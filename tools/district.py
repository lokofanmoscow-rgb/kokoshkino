"""Generate the standalone ODbL map. Input: OSM XML for the bbox in README."""
import collections
import json
import math
import random
import sys
import xml.etree.ElementTree as ET
from pathlib import Path
from shapely import LineString, Point, Polygon, STRtree, orient_polygons, union_all, prepare

random.seed(117010)
root = ET.parse(sys.argv[1]).getroot()

def xy(el):
    """Local coordinates: align the two main streets like the supplied rotated plan."""
    e = (float(el.get('lon')) - 37.1649527) * 63044
    n = (float(el.get('lat')) - 55.6004971) * 111335
    return (round(428 + (.676*e - .737*n)*1.038, 2),
            round(694 - (.737*e + .676*n)*1.038, 2))

def tags(el):
    return {e.get('k'):e.get('v') for e in el.findall('tag')}

nodes = {i.get('id'):xy(i) for i in root.findall('node')}
ways = [(tags(i),[nodes[n.get('ref')] for n in i.findall('nd')]) for i in root.findall('way')]
# Outer carriageway and the village side of the nearest D4 track.
west = [(-20,-26),(-20,370),(61,454),(91,487),(118,531),(134,584),(140,645),(126,790),
        (130,862),(146,910),(174,963),(205,997),(322,1112),(391,1182),(418,1225),(434,1261),(448,1310)]
east = [(748,-26),(756,34),(766,220),(772,420),(773,611),(780,790),(777,931),
        (769,989),(758,1041),(742,1093),(688,1224),(654,1310)]
border = Polygon(west+east[::-1])
prepare(border)
data = collections.defaultdict(list, border=west+east[::-1])
project = Path(__file__).resolve().parents[1]
def parts(g,kind):
    if g.is_empty: return
    if isinstance(g,kind): yield g
    elif hasattr(g,'geoms'):
        for i in g.geoms:yield from parts(i,kind)

def points(coords):
    return [[round(x,2),round(y,2)] for x,y in coords]

def ring(p):
    return points(orient_polygons(p).exterior.coords[:-1])

widths = dict(secondary=8, tertiary=7.6, tertiary_link=5, residential=6.4, living_street=4.8,
              unclassified=5, service=3.9, footway=1.9, cycleway=2, path=1.35, steps=2, pedestrian=4)
blocks, paving, parking, woods, buildings, streets, trees, gates = [], [], [], [], [], [], [], []
for t,p in ways:
    if len(p)<2:continue
    line=LineString(p)
    if not border.intersects(line) and not (line.is_ring and Polygon(p).is_valid and Polygon(p).contains(border)):continue
    if t.get('location')=='underground' or t.get('tunnel')=='yes':continue
    if t.get('highway') in widths and t.get('area')!='yes':
        kind=t['highway']
        width=widths[kind]
        if t.get('lanes')=='1':width=4.3
        if t.get('lanes')=='3':width=10
        if t.get('service')=='driveway':width=3.2
        try:width=float(t.get('width',width))
        except ValueError:pass
        rank=0 if kind in ('footway','steps','path','cycleway','pedestrian') else (1 if kind in ('service','living_street') else 2)
        for seg in parts(line.intersection(border),LineString):
            if seg.length<.2: continue
            seg=seg.simplify(.08)
            name=t.get('name','')
            data['roads'].append([rank,width,name if len(name)<32 else '',points(seg.coords)])
            paving.append(seg.buffer(width/2+.5))
            if rank==2:streets.append((seg,width))
    if t.get('barrier') in ['wall','fence','guard_rail']:
        for seg in parts(line.intersection(border),LineString):
            if seg.length>2:gates.append((seg,t.get('barrier')))
    if t.get('natural')=='tree_row':
        for s in range(1,int(line.length),6):trees.append(line.interpolate(s))
    if p[0]!=p[-1] or len(p)<4:continue
    g=Polygon(p).buffer(0).intersection(border)
    for poly in parts(g,Polygon):
        if poly.area<2:continue
        poly=poly.simplify(.15)
        b=t.get('building')
        levels=int(float(t.get('building:levels',0)))
        street=t.get('addr:street','')
        number=t.get('addr:housenumber','')
        if t.get('building:part') and levels>=9:
            b,street,number='apartments','улица Дзержинского', '8' if poly.centroid.y<310 else '6'
        if b and b not in ['no','roof','train_station']:
            if street=='улица Дзержинского' and number in ('6','8') and not levels: continue
            if street=='улица Труда' and number=='7А':levels=3
            if street=='Дачная улица' and number=='7А':b='kindergarten'
            if b=='yes' and street in ('улица Кирова','Минская улица'):b='house'
            h=float(t.get('height',0))
            if not levels: levels={'kindergarten':2,'clinic':2,'hospital':2,'school':2}.get(b,1)
            if not h:h=levels*3.1+(.95 if levels>1 else .8)
            data['buildings'].append([b,levels,round(h,2),street,number,t.get('building:material',''),ring(poly)])
            buildings.append(poly)
            continue
        kind=None
        if t.get('amenity')=='parking':
            kind='parking'
            parking.append(poly)
        elif t.get('natural') in ('wood','scrub') or t.get('landuse')=='forest':
            kind='wood'
            woods.append(poly)
        elif t.get('leisure') in ('pitch','playground','park','garden'):kind=t['leisure']
        elif t.get('landuse') in ('flowerbed','grass'):kind=t['landuse']
        elif t.get('area')=='yes' and t.get('highway'):kind='square'
        if kind:
            data['land'].append([kind,ring(poly)])
            if kind in ('parking','square','pitch','playground'):paving.append(poly)
# Some old outlines are fully contained in a newer outline of the same block.
def duplicate(i, entry):
    return any(i!=j and entry[3:5]==other[3:5] and entry[4]
               and buildings[j].area>buildings[i].area and buildings[j].covers(buildings[i])
               for j,other in enumerate(data['buildings']))
data['buildings']=[b for i,b in enumerate(data['buildings']) if not duplicate(i,b)]
# Above-ground vestibule and station forecourt, separately from the mapped tunnel.
station=Polygon([(755.8,575),(767,575),(768,622),(756.9,622)])
buildings.append(station)
data['buildings'].append(['station',1,5.9,'Железнодорожная улица','МЦД','',ring(station)])
for area in [[(737,568),(757,562),(759,630),(724,636),(722,607),(738,603)],
             [(320,650),(380,654),(385,693),(319,682)],[(676,738),(729,740),(715,796),(656,786)]]:
    data['land'].append(['square',area])
    paving.append(Polygon(area))
solid=union_all(buildings)
prepare(solid)
streetindex=STRtree([s for s,w in streets])
for i in root.findall('node'):
    t=tags(i)
    if not t:continue
    x,z=nodes[i.get('id')]
    pt=Point(x,z)
    if not border.contains(pt):continue
    kind=t.get('highway') or t.get('amenity')
    if t.get('natural')=='tree': trees.append(pt)
    if kind in ('crossing','bus_stop','bench','street_lamp','traffic_signals'):
        seg,w=streets[streetindex.nearest(pt)]
        d=seg.project(pt)
        a,b=seg.interpolate(max(0,d-.5)),seg.interpolate(d+.5)
        ang=round(math.atan2(b.y-a.y,b.x-a.x),4)
        if kind=='crossing' and pt.distance(seg)>w*.55:continue
        if kind=='traffic_signals' and pt.distance(seg)<w*.5:continue
        if kind=='bus_stop' and (b.x-a.x)*(z-a.y)-(b.y-a.y)*(x-a.x)<0:ang+=math.pi
        data['props'].append([kind,x,z,round(ang,4),w])
        blocks.append(pt.buffer(2))
for seg,w in streets:
    if seg.length<20:continue
    for d in range(11,int(seg.length),34):
        a,b=seg.interpolate(d-1),seg.interpolate(d)
        ang=math.atan2(b.y-a.y,b.x-a.x)
        side=1 if random.random()>.5 else -1
        pt=Point(b.x-math.sin(ang)*side*(w/2+1.15), b.y+math.cos(ang)*side*(w/2+1.15))
        if not border.contains(pt) or solid.distance(pt)<1.8:continue
        if min(pt.distance(s)-v/2 for s,v in streets)<.5:continue
        data['props'].append(['lamp',round(pt.x,2),round(pt.y,2),round(ang+(math.pi if side<0 else 0),4),w])
        blocks.append(pt.buffer(.8))
# Split fences at mapped paths so gates are passable.
walk=union_all(paving)
prepare(walk)
for seg,kind in gates:
    for s in parts(seg.difference(walk),LineString):
        if s.length>1.8:
            data['fences'].append([kind,points(s.simplify(.3).coords)])
            blocks.append(s.buffer(.55))
for lot in parking:
    if lot.area<20:continue
    r=list(lot.minimum_rotated_rectangle.exterior.coords)
    if math.dist(r[0],r[1])<math.dist(r[1],r[2]):r=r[1:]+r[1:2]
    a,b,c=r[:3]
    lng,dep=math.dist(a,b),math.dist(b,c)
    angle=math.atan2(b[1]-a[1],b[0]-a[0])
    step=2.85 if dep>=4.5 else 6
    for j in range(int(lng/step)):
        if random.random()<.30:continue
        u=(j+.5)*step/lng
        v=min(.5,2.7/dep)
        pt=Point(*[a[k]+u*(b[k]-a[k])+v*(c[k]-b[k]) for k in (0,1)])
        if lot.contains(pt) and pt.distance(solid)>2.6 and all(pt.distance(s)>w*.5+1.4 for s,w in streets):
            data['cars'].append([round(pt.x,2),round(pt.y,2),round(angle+(math.pi/2 if dep>=4.5 else 0)+random.choice([0,math.pi]),3)])
            blocks.append(pt.buffer(2))
wild=union_all(woods)
prepare(wild)
excluded=union_all([solid.buffer(2),walk.buffer(.65),*blocks,LineString(east).buffer(8)])
prepare(excluded)
planted=set()
def plant(pt):
    key=(round(pt.x/4),round(pt.y/4))
    if key in planted or not border.contains(pt) or excluded.intersects(pt):return
    planted.add(key)
    data['trees'].append([round(pt.x,1),round(pt.y,1),round(random.uniform(6,16),1)])
for pt in trees:plant(pt)
for s,w in streets:
    for m in range(5,int(s.length),11):
        u,v=s.interpolate(m),s.interpolate(m+1)
        a=math.atan2(v.y-u.y,v.x-u.x)
        for side in (-1,1):
            space=side*(w*.5+random.uniform(3.2,6.2))
            if random.random()>.33:plant(Point(u.x+math.sin(a)*space,u.y-math.cos(a)*space))
for n in range(20000):
    pt=Point(random.uniform(-20,780),random.uniform(-26,1310))
    if wild.contains(pt) or (pt.x<200 and pt.y<290) or random.random()<.155:plant(pt)
for k,v in data.items():print(k,len(v))
print('Buildings with addresses',sum(bool(b[4]) for b in data['buildings']))
(project/'assets/map.js').write_text('// © OpenStreetMap contributors, ODbL 1.0 — https://www.openstreetmap.org/copyright\nconst district='+json.dumps(data,ensure_ascii=False,separators=(',',':'))+';\n',encoding='utf-8')
