import { execFile } from 'node:child_process'
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { promisify } from 'node:util'
import ffmpegPath from 'ffmpeg-static'
import sharp from 'sharp'
import { prisma } from '~/server/utils/prisma'

const execFileAsync = promisify(execFile)
function escapeXml(value:string){return value.replace(/[<>&'\"]/g,char=>({'<':'&lt;','>':'&gt;','&':'&amp;',"'":'&apos;','"':'&quot;'}[char]!))}
function filter(motion:string,width:number,height:number,duration:number){
  const base=`scale=${width}:${height}:force_original_aspect_ratio=increase,crop=${width}:${height}`
  const frames=duration*30
  if(motion==='zoom-in')return `${base},zoompan=z='min(zoom+0.0015,1.12)':d=${frames}:x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':s=${width}x${height}:fps=30,format=yuv420p`
  if(motion==='zoom-out')return `${base},zoompan=z='if(eq(on,1),1.12,max(1,zoom-0.0015))':d=${frames}:x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':s=${width}x${height}:fps=30,format=yuv420p`
  if(motion==='pan-left')return `${base},zoompan=z=1.12:d=${frames}:x='(iw-iw/zoom)*on/${Math.max(frames-1,1)}':y='ih/2-(ih/zoom/2)':s=${width}x${height}:fps=30,format=yuv420p`
  if(motion==='pan-right')return `${base},zoompan=z=1.12:d=${frames}:x='(iw-iw/zoom)*(1-on/${Math.max(frames-1,1)})':y='ih/2-(ih/zoom/2)':s=${width}x${height}:fps=30,format=yuv420p`
  return `${base},fps=30,format=yuv420p`
}

export async function renderVideo(jobId:string,options:{subtitles:boolean;voice:boolean;music:boolean}){
  const job=await prisma.exportJob.findUnique({where:{id:jobId},include:{project:{include:{shots:true,timeline:{orderBy:{order:'asc'}}}}}});if(!job)return
  const project=job.project;const width=project.aspectRatio==='9:16'?720:project.aspectRatio==='16:9'?1280:720;const height=project.aspectRatio==='9:16'?1280:project.aspectRatio==='16:9'?720:720
  const work=join(process.cwd(),'.tmp','exports',jobId);const outDir=join(process.cwd(),'public','uploads',project.id,'exports');await mkdir(work,{recursive:true});await mkdir(outDir,{recursive:true})
  try{
    await prisma.exportJob.update({where:{id:jobId},data:{status:'processing',progress:10,stage:'正在生成镜头动画'}})
    const segments:string[]=[]
    for(const [index,item] of project.timeline.entries()){
      const shot=project.shots.find(value=>value.id===item.shotId)!;
      const segment=join(work,`segment-${index}.mp4`)
      const voicePath=options.voice&&shot.voiceUrl?join(process.cwd(),'public',shot.voiceUrl.replace(/^\//,'')):null

      let subtitlePngPath = null
      if(options.subtitles&&(shot.subtitle||shot.dialogue)){
         const text=escapeXml(shot.subtitle||shot.dialogue||'');
         const svg=Buffer.from(`<svg width="${width}" height="${height}"><rect x="${width*.08}" y="${height-155}" width="${width*.84}" height="95" rx="8" fill="rgba(0,0,0,.68)"/><text x="${width/2}" y="${height-96}" text-anchor="middle" font-family="Microsoft YaHei, sans-serif" font-size="32" font-weight="700" fill="white">${text.slice(0,28)}</text></svg>`);
         subtitlePngPath = join(work, `sub-${index}.png`);
         await sharp({create:{width,height,channels:4,background:{r:0,g:0,b:0,alpha:0}}}).composite([{input:svg}]).png().toFile(subtitlePngPath)
      }

      if (shot.videoUrl) {
         const videoSource = join(process.cwd(),'public',shot.videoUrl.replace(/^\//,''));
         const args = ['-y', '-stream_loop', '-1', '-i', videoSource]
         if (subtitlePngPath) args.push('-i', subtitlePngPath)
         if (voicePath) args.push('-i', voicePath)
         else args.push('-f','lavfi','-i','anullsrc=channel_layout=stereo:sample_rate=44100')
         
         const audioIndex = subtitlePngPath ? 2 : 1
         
         let filterStr = `[0:v]scale=${width}:${height}:force_original_aspect_ratio=increase,crop=${width}:${height},fps=30,format=yuv420p`
         if (subtitlePngPath) filterStr += `[bg];[bg][1:v]overlay=0:0[outv]`
         else filterStr += `[outv]`
         
         args.push('-t', String(item.duration), '-filter_complex', filterStr, '-map', '[outv]', '-map', `${audioIndex}:a:0`, '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '21', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '128k', '-shortest', segment)
         
         await execFileAsync(ffmpegPath!, args, {windowsHide:true, maxBuffer:1024*1024*10})
      } else {
         const source=join(process.cwd(),'public',shot.imageUrl!.replace(/^\//,''));
         const frame=join(work,`frame-${index}.png`);
         let image=sharp(source).resize(width,height,{fit:'cover'})
         if (subtitlePngPath) {
             const svg=Buffer.from(`<svg width="${width}" height="${height}"><rect x="${width*.08}" y="${height-155}" width="${width*.84}" height="95" rx="8" fill="rgba(0,0,0,.68)"/><text x="${width/2}" y="${height-96}" text-anchor="middle" font-family="Microsoft YaHei, sans-serif" font-size="32" font-weight="700" fill="white">${escapeXml(shot.subtitle||shot.dialogue||'').slice(0,28)}</text></svg>`);
             image=image.composite([{input:svg}])
         }
         await image.png().toFile(frame)
         const args=['-y','-loop','1','-i',frame]
         if(voicePath) args.push('-i',voicePath)
         else args.push('-f','lavfi','-i','anullsrc=channel_layout=stereo:sample_rate=44100')
         args.push('-t',String(item.duration),'-vf',filter(shot.motion,width,height,item.duration),'-map','0:v:0','-map','1:a:0','-c:v','libx264','-preset','veryfast','-crf','21','-pix_fmt','yuv420p','-c:a','aac','-b:a','128k','-shortest',segment)
         await execFileAsync(ffmpegPath!,args,{windowsHide:true,maxBuffer:1024*1024*10})
      }
      segments.push(segment);await prisma.exportJob.update({where:{id:jobId},data:{progress:10+Math.round(((index+1)/project.timeline.length)*65)}})
    }
    await prisma.exportJob.update({where:{id:jobId},data:{progress:82,stage:'正在合成视频'}})
    const list=join(work,'concat.txt');await writeFile(list,segments.map(path=>`file '${path.replace(/'/g,"'\\''")}'`).join('\n'))
    const filename=`${crypto.randomUUID()}.mp4`;const combined=join(work,'combined.mp4');await execFileAsync(ffmpegPath!,['-y','-f','concat','-safe','0','-i',list,'-c','copy',combined],{windowsHide:true,maxBuffer:1024*1024*10})
    const output=join(outDir,filename)
    const musicPath=options.music&&project.musicUrl?join(process.cwd(),'public',project.musicUrl.replace(/^\//,'')):null
    if(musicPath){await execFileAsync(ffmpegPath!,['-y','-i',combined,'-stream_loop','-1','-i',musicPath,'-filter_complex','[1:a]volume=0.18[m];[0:a][m]amix=inputs=2:duration=first:dropout_transition=2[a]','-map','0:v','-map','[a]','-c:v','copy','-c:a','aac','-shortest','-movflags','+faststart',output],{windowsHide:true,maxBuffer:1024*1024*10})}
    else await execFileAsync(ffmpegPath!,['-y','-i',combined,'-c','copy','-movflags','+faststart',output],{windowsHide:true,maxBuffer:1024*1024*10})
    const outputUrl=`/uploads/${project.id}/exports/${filename}`;await prisma.exportJob.update({where:{id:jobId},data:{status:'completed',progress:100,stage:'导出完成',outputUrl}});await prisma.project.update({where:{id:project.id},data:{status:'completed'}})
  }catch(error){await prisma.exportJob.update({where:{id:jobId},data:{status:'failed',stage:'导出失败',error:error instanceof Error?error.message.slice(0,500):'FFmpeg 导出失败'}});await prisma.project.update({where:{id:project.id},data:{status:'failed'}})}finally{await rm(work,{recursive:true,force:true}).catch(()=>{})}
}
