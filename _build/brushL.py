import re, sys, itertools
V='M38 10c6-3 15-2 19 1 2 6 1 14 0 22-1 15 0 31 1 46 0 6 1 11-1 15-5 2-13 2-19 0-3-6-2-14-2-21 0-17-1-33-1-49 0-5 0-10 3-14z'
F='M36 88c10-3 24-4 38-4 11 0 22 1 33 4 3 2 4 6 2 9-4 3-10 2-15 2-14 0-28 1-42 3-5 1-11 2-15-1-3-3-4-10-1-13z'
G1='M44 20c1 18 0 40 1 62l-2 0c-1-22 0-44 0-62z M50 16c1 22 1 46 2 70l-1.6 0c-1-24-1-48-1.4-70z'
G2='M56 92c14-1 30-1 46 1l0 1.6c-16-1.6-32-1.6-46-1z'
cnt=itertools.count(1)
def brush(cls='brand-mark', extra=''):
    i=next(cnt); g=f'lcb{i}'
    return (f'<svg class="{cls}" viewBox="28 4 94 104" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="LINCASTLE brush L"{extra}>'
            f'<defs><linearGradient id="{g}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e11d3a"/><stop offset="1" stop-color="#8f0a1f"/></linearGradient></defs>'
            f'<path fill="url(#{g})" d="{V}"/><path fill="url(#{g})" d="{F}"/>'
            f'<path fill="#fff" opacity=".22" d="{G1}"/><path fill="#fff" opacity=".2" d="{G2}"/>'
            f'<circle cx="113" cy="86" r="2.2" fill="#b3142f"/><circle cx="117" cy="92" r="1.3" fill="#b3142f"/></svg>')
def diamond(cls='', rect_extra='', extra=''):
    c=f' class="{cls}"' if cls else ''
    return (f'<svg{c} viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"{extra}>'
            f'<rect x="14" y="14" width="72" height="72" rx="14" transform="rotate(45 50 50)" fill="#c8102e"{rect_extra}/>'
            f'<g transform="translate(19.5 25.5) scale(.43)"><path fill="#fff" d="{V}"/><path fill="#fff" d="{F}"/>'
            f'<path fill="#c8102e" opacity=".35" d="{G1}"/><path fill="#c8102e" opacity=".3" d="{G2}"/>'
            f'<circle cx="113" cy="86" r="2.4" fill="#fff"/><circle cx="117" cy="92" r="1.5" fill="#fff"/></g></svg>')
