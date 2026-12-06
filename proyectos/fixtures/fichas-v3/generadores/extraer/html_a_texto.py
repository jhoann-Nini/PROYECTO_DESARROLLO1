import re,html,sys
t=open(sys.argv[1],errors='ignore').read()
t=re.sub(r'(?s)<(script|style|noscript|svg).*?</\1>','',t); t=re.sub(r'<(br|/p|/li|/h\d|/div|/td|/tr)[^>]*>','\n',t); t=html.unescape(re.sub(r'<[^>]+>','',t))
t=re.sub(r'[ \t\xa0]+',' ',t); t=re.sub(r'(\n ?)+','\n',t); print(t)
