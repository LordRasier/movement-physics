"""Encode the 44 Blender sequences, a continuous H.264 reel and a GIF set."""
from pathlib import Path
import json,subprocess as sp,sys,time,re
src,root,traces=[Path(v).resolve() for v in sys.argv[1:4]]
clips=root/'Clips';gifs=root/'GIFs'
for d in clips,gifs:d.mkdir(exist_ok=True,parents=True)
ff=['ffmpeg','-hide_banner','-nostdin','-loglevel','error','-y','-threads','3','-filter_threads','2','-filter_complex_threads','2']
playlist=[]
for demo in json.loads(traces.read_text())['demos']:
    code='%02d'%demo['id']
    name=code+'-'+re.sub('[^a-zA-Z0-9]+','-',demo['title'])
    folder=src/code
    srcfile=folder/'f0120.png'
    if '--wait' in sys.argv:
        limit=time.monotonic()+1200
        while not srcfile.is_file():
            if time.monotonic()>limit:raise TimeoutError(srcfile)
            time.sleep(1)
        time.sleep(.5)
    assert all((folder/('f%04d.png'%i)).exists() for i in range(1,121))
    movie=clips/(name+'.mp4');gif=gifs/(name+'.gif')
    playlist.append("file 'Clips/"+movie.name+"'")
    inp=['-framerate','30','-start_number','1','-i',str(folder/'f%04d.png')]
    if not movie.exists() or movie.stat().st_mtime<srcfile.stat().st_mtime:
        sp.run(ff+inp+['-an','-c:v','libx264','-preset','veryfast','-crf','15','-pix_fmt','yuv420p','-threads','4','-movflags','+faststart',str(movie)],check=True)
    if not gif.exists() or gif.stat().st_mtime<srcfile.stat().st_mtime:
        filt='fps=15,scale=480:450:flags=lanczos,split[a][b];[a]palettegen=stats_mode=full:reserve_transparent=1[p];[b][p]paletteuse=dither=bayer:bayer_scale=4:diff_mode=rectangle'
        sp.run(ff+inp+['-filter_complex',filt,'-loop','0',str(gif)],check=True)
    print('Encoded',name,movie.stat().st_size,gif.stat().st_size,flush=True)
index=root/'segments.txt'
index.write_text(chr(10).join(playlist),encoding='ascii')
sp.run(ff+['-f','concat','-safe','0','-i',str(index),'-c','copy','-movflags','+faststart',str(root/'Movement-Physics.mp4')],check=True)
