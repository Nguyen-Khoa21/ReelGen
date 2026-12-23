exec(open('build/fix1.py',encoding='utf8').read().split("sub('build/mk_sets.py'")[0])
sub('build/sets_body.js',[
 ("q.strokeStyle = '#E4F4EE'; q.lineWidth = 5","q.strokeStyle = '#6F9C92'; q.lineWidth = 5"),
 ("[0.4, 0.9, 1.6, -1.6, -0.9, -1.4, -2.2][i]","[0.0, -0.3, -0.7, -1.6, -0.9, -1.4, -2.2][i]"),
 ("new THREE.TorusGeometry(0.75, 0.05, 8, 30), C('#4A4454'))","new THREE.TorusGeometry(0.75, 0.05, 8, 30), C('#4A4454'), { cast: false })"),
])
sub('build/shots_body.js',[("[0, 2.0, 6.0], [0, 2.0, 5.5], [0, 1.9, -0.5]","[0, 2.25, 6.5], [0, 2.1, 6.0], [0, 2.15, -0.5]")])
