# Maakt stemmen.js uit verhaal.js. Gebruik: python3 stemmen.py <map met verhaal.js> <map paola> <map riccardo> [map whisper]
# Met whisper erbij: van elke zin een paar pogingen, en de best verstaanbare wint.
import sherpa_onnx as s,re,difflib,json,subprocess,base64,wave,numpy as np,glob,sys,os
map_=sys.argv[1]
I=json.loads(subprocess.run(['node','-e','global.window={};require(process.argv[1]);process.stdout.write(JSON.stringify(window.VERHAAL))',os.path.abspath(map_)+'/verhaal.js'],capture_output=True,check=True).stdout)
def m(d):
    o=glob.glob(d+'/**/*.onnx',recursive=True)[0];r=os.path.dirname(o)
    return s.OfflineTts(s.OfflineTtsConfig(model=s.OfflineTtsModelConfig(vits=s.OfflineTtsVitsModelConfig(model=o,tokens=r+'/tokens.txt',data_dir=r+'/espeak-ng-data'),num_threads=2)))
V={'p':m(sys.argv[2]),'r':m(sys.argv[3])}
# stem, tempo (lager is langzamer), toonhoogte
C={'pina':('p',.85,.93),'gino':('r',.82,.88),'herder':('r',1.0,.98),'wij':('p',.75,1),'kat':('p',.7,1.5),'geit':('r',.6,1.35)}
def wie(k):
    if k=='miao':return 'kat'
    if k=='beee':return 'geit'
    return {'h':'herder','g':'gino','w':'gino','p':'pina','k':'pina'}.get(k[0],'wij')
L=[('wij',z[0]) for z in I['zinnen'].values()]+[('wij',d[0]) for d in I['dingen'].values()]+[(wie(k),u[0]) for k,u in I['uit'].items()]
uit={};tmp='/tmp/stem';os.makedirs(tmp,exist_ok=True)
W=None
if len(sys.argv)>4:
    d=glob.glob(sys.argv[4]+'/**/*encoder.int8.onnx',recursive=True)[0].replace('encoder.int8.onnx','')
    W=s.OfflineRecognizer.from_whisper(encoder=d+'encoder.int8.onnx',decoder=d+'decoder.int8.onnx',tokens=d+'tokens.txt',language='it',num_threads=2)
def schoon(t):return re.sub('[^a-zàèéìòù ]','',t.lower().replace('’',"'").replace("'",' ')).strip()
def score(f,t):
    x=np.frombuffer(subprocess.run(['ffmpeg','-loglevel','error','-i',f,'-ar','16000','-f','f32le','-'],capture_output=True).stdout,'f4')
    q=W.create_stream();q.accept_waveform(16000,x);W.decode_stream(q);return difflib.SequenceMatcher(None,schoon(q.result.text),schoon(t)).ratio()
def maak(i,k,t,p):
    v,sp,pi=C[k];a=V[v].generate(t.replace('’',"'"),sid=0,speed=sp*(1-.04*(p%3)));x=np.array(a.samples);f=f'{tmp}/{i}-{p}'
    w=wave.open(f+'.wav','wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(a.sample_rate);w.writeframes((np.clip(x,-1,1)*32767).astype('<i2').tobytes());w.close()
    subprocess.run(['ffmpeg','-y','-loglevel','error','-i',f+'.wav','-af',f'asetrate={int(a.sample_rate*pi)},aresample=24000,atempo={1/pi:.4f},loudnorm=I=-16:TP=-1.5,aresample=24000,apad=pad_dur=0.15','-ac','1','-b:a','48k','-bitexact',f+'.mp3'],check=True)
    return f+'.mp3'
def beste(a):
    i,(k,t)=a;top=(-1,None)
    for p in range(6 if W and k not in('kat','geit') else 1):
        f=maak(i,k,t,p);q=score(f,t) if W else 1
        if q>top[0]:top=(q,f)
        if q>.97:break
    print(round(top[0],2),t,flush=True);return top[1]
for i,(k,t) in enumerate(L):
    f=beste((i,(k,t)))
    uit[t]='data:audio/mpeg;base64,'+base64.b64encode(open(f,'rb').read()).decode()
json.dump([[k,t] for k,t in L],open(tmp+'/L.json','w'))
open(map_+'/stemmen.js','w').write('// Gemaakt door gereedschap/stemmen.py, niet met de hand aanpassen.\nwindow.STEMMEN='+json.dumps(uit,ensure_ascii=False,indent=0)+';\n')
print(len(uit),'stemmen')
