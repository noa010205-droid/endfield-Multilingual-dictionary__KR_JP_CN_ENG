"""Generate display-only romanization. Full mode requires the pinned packages.
Offline preview never substitutes Chinese readings for Japanese kanji."""
import argparse, collections, json, pathlib, re, subprocess, unicodedata
from functools import lru_cache
root=pathlib.Path(__file__).resolve().parent.parent
parser=argparse.ArgumentParser(); parser.add_argument('--offline-preview',action='store_true'); args=parser.parse_args()
if not args.offline_preview:
    import pykakasi
    from pypinyin import pinyin, Style
    from korean_romanizer.romanizer import Romanizer
    kks=pykakasi.kakasi()
path=root/'web/data/dictionary.json'; rows=json.loads(path.read_text(encoding='utf-8'))
patterns={'ko':re.compile(r'[\uac00-\ud7a3]'),'ja':re.compile(r'[\u3041-\u30fa\u3400-\u9fff\uf900-\ufaff々〆]'),'zh':re.compile(r'[\u3400-\u9fff\uf900-\ufaff]')}
# Normalize just for pronunciation, not stored names. Roman numeral normalization is intentional.
def norm(s): return unicodedata.normalize('NFKC',s)
def compact(s): return ' '.join(s.split())
def latin(s): return not any(p.search(s) for p in patterns.values())
# Kana-only Hepburn, with long vowel mark expressed using repeated vowel.
base={}
for kana,rom in [('あいうえお','a i u e o'),('かきくけこ','ka ki ku ke ko'),('がぎぐげご','ga gi gu ge go'),('さしすせそ','sa shi su se so'),('ざじずぜぞ','za ji zu ze zo'),('たちつてと','ta chi tsu te to'),('だぢづでど','da ji zu de do'),('なにぬねの','na ni nu ne no'),('はひふへほ','ha hi fu he ho'),('ばびぶべぼ','ba bi bu be bo'),('ぱぴぷぺぽ','pa pi pu pe po'),('まみむめも','ma mi mu me mo'),('やゆよ','ya yu yo'),('らりるれろ','ra ri ru re ro'),('わゐゑをんゔ','wa wi we o n vu'),('ぁぃぅぇぉゃゅょゎ','a i u e o ya yu yo wa')]: base.update(zip(kana,rom.split()))
for k,v in list(base.items()):
    if v.endswith('i') and len(v)>1:
        stem=v[:-1]; stem={'sh':'sh','ch':'ch','j':'j'}.get(stem,stem+'y')
        for c,end in zip('ゃゅょ','auo'): base[k+c]=stem+end
base.update(dict(zip('ふぁ ふぃ ふぇ ふぉ ふゅ てぃ でぃ てゅ でゅ とぅ どぅ うぃ うぇ うぉ しぇ じぇ ちぇ つぁ つぃ つぇ つぉ ゔぁ ゔぃ ゔぇ ゔぉ ゔゅ すぃ ずぃ いぇ くぁ ぐぁ'.split(),'fa fi fe fo fyu ti di tyu dyu tu du wi we wo she je che tsa tsi tse tso va vi ve vo vyu si zi ye kwa gwa'.split())))
def kana(s):
    s=''.join(chr(ord(c)-0x60) if 'ァ'<=c<='ヶ' else c for c in s); out=''; i=0; gem=False
    while i<len(s):
        c=s[i]
        if c=='っ': gem=True; i+=1; continue
        if c=='ー':
            if out and out[-1] in 'aiueo': out+=out[-1]
            i+=1; continue
        if s[i:i+2] in base: v=base[s[i:i+2]]; i+=2
        else: v=base.get(c,c); i+=1
        if gem:
            if v.startswith('ch'): out+='t'
            elif v and v[0] in 'bcdfghjklmnpqrstvwxyz': out+=v[0]
            gem=False
        if out.endswith('n') and v and v[0] in 'aeiouy' and c!='ん' and (i>=2 and s[i-2]=='ん'): out+="'"
        out+=v
    return out
lex={}
for line in (root/'scripts/japanese-reading-overrides.tsv').read_text(encoding='utf-8').splitlines():
    if line and not line.startswith('#'):
        a,b=line.split('\t',1); lex[norm(a)]=b.strip()
lex.update({'の':'no','と':'to','を':'o'})
keys=sorted(lex,key=len,reverse=True); rx=re.compile('|'.join(re.escape(x) for x in keys))
han=re.compile(r'[\u3400-\u9fff\uf900-\ufaff々〆]')
def jp(s):
    # Only use phrase substitutions offline if ALL remaining kanji are resolved.
    if not args.offline_preview:
        if not han.search(s): return kana(s)
        if s in lex: return lex[s]
        return compact(' '.join(lex.get(t['orig'],t['hepburn']) for t in kks.convert(s)))
    parts=[]; pos=0
    for m in rx.finditer(s):
        if m.start()>pos: parts.append(kana(s[pos:m.start()]))
        parts.append(lex[m.group()]); pos=m.end()
    if pos<len(s): parts.append(kana(s[pos:]))
    out=compact(' '.join(parts))
    return out if latin(out) else ''
# ICU fallbacks for the local preview; one batch per language.
preview={}
if args.offline_preview:
    for lang,trans in [('ko','Hangul-Latin'),('zh','Han-Latin')]:
        ss=sorted({norm(r['names'][lang]) for r in rows if r['names'].get(lang) and patterns[lang].search(r['names'][lang]) and '\n' not in r['names'][lang]})
        output=subprocess.run(['uconv','-x',trans],input='\n'.join(ss)+'\n',text=True,capture_output=True,check=True).stdout.splitlines()
        if len(output)!=len(ss): raise RuntimeError('ICU row count mismatch')
        preview[lang]=dict(zip(ss,output))
ko_overrides={'관리자':'gwallija','매립형 파이프 입구':'maeriphyeong paipeu ipgu','매립형 파이프 출구':'maeriphyeong paipeu chulgu','전동 채굴기':'jeondong chaegulgi','펠리카':'pellika'}
@lru_cache(None)
def convert(lang,raw):
    if not raw or not patterns[lang].search(raw): return ''
    s=norm(raw)
    if lang=='ja': result=jp(s)
    elif lang=='ko': result=ko_overrides.get(s) or (preview['ko'].get(s,'') if args.offline_preview else Romanizer(s).romanize())
    else: result=preview['zh'].get(s,'') if args.offline_preview else ' '.join(t[0] for t in pinyin(s,style=Style.TONE,heteronym=False,errors='default'))
    result=unicodedata.normalize('NFC',compact(result))
    return result if result and latin(result) and re.search('[a-zA-Z]',result) else ''
coverage=collections.Counter(); eligible=collections.Counter(); missing=[]
for r in rows:
    out={}
    for lang in ['ko','ja','zh']:
        raw=r['names'].get(lang) or ''
        if patterns[lang].search(raw):
            eligible[lang]+=1
            value=convert(lang,raw)
            if value: out[lang]=value;coverage[lang]+=1
            else: missing.append((r['id'],lang,raw))
    r['pronunciations']=out
    r['pronunciationMode']='preview' if args.offline_preview else 'automatic'
path.write_text(json.dumps(rows,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
versionpath=root/'web/data/version.json'; version=json.loads(versionpath.read_text()); version.update(version='2026.12.07.18',pronunciationMode='preview' if args.offline_preview else 'automatic',pronunciationCoverage=dict(coverage)); versionpath.write_text(json.dumps(version,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
report={'mode':version['pronunciationMode'],'entries':len(rows),'eligible':dict(eligible),'coverage':dict(coverage),'missing':len(missing),'notes':'Generated readings are approximations; game-specific readings are not official. English deliberately omitted.'}
(root/'scripts/pronunciation-report.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
(root/'scripts/unresolved-pronunciation.tsv').write_text('id\tlang\tname\n'+'\n'.join('\t'.join(x) for x in missing)+'\n',encoding='utf-8')
print(json.dumps(report,ensure_ascii=False))
