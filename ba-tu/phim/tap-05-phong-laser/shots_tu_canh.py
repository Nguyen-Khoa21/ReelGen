"""Đổi canh.json (khung hình) sang shots.json (giây) cho phần tiếng động. Chạy sau dung_giong.py."""
import json
json.dump([{'name':c['ten'],'start':c['f0']/30,'end':c['f1']/30} for c in json.load(open('canh.json'))],open('shots.json','w'))
