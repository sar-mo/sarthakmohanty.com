import * as THREE from 'three'

/**
 * Base
 */
// Canvas
const canvas = document.querySelector('canvas.gymIcon')

// Scene
const scene = new THREE.Scene()

// Function to create dumbbell
const createDumbbell = (radius, height, segments) => {
    const dumbbell = new THREE.Group()

    const diskGeometry = new THREE.CylinderGeometry(radius, radius, 0.25, segments)
    const barGeometry = new THREE.CylinderGeometry(radius / 4, radius / 4, height, segments)

    const diskTop = new THREE.Mesh(diskGeometry, material)
    const diskBottom = diskTop.clone()
    const bar = new THREE.Mesh(barGeometry, material)

    diskTop.position.y = height / 2
    diskBottom.position.y = -height / 2

    dumbbell.add(diskTop)
    dumbbell.add(diskBottom)
    dumbbell.add(bar)

    return dumbbell
}

const material = new THREE.MeshPhongMaterial({
    color: 0x1C1C1C, 
    flatShading: true,
})

// Create dumbbell and add it to scene
const dumbbell = createDumbbell(0.5, 1, 32)
dumbbell.rotation.z = Math.PI / 2
scene.add(dumbbell)

// Add ambient light
const light = new THREE.AmbientLight(0xffffff); 
scene.add(light);

// Sizes
const sizes = {
    width: 250,
    height: 200
}

// Camera
const camera = new THREE.PerspectiveCamera(75, sizes.width / sizes.height, 0.1, 100)
camera.position.z = 1.3
scene.add(camera)

// Cursor
const cursor = {
    x: 0,
    y: 0
}

// Mouse controls
canvas.addEventListener('mousemove', (event) => {
    const rect = canvas.getBoundingClientRect();

    cursor.x = ((event.clientX - rect.left) / canvas.clientWidth) * 2 - 1;
    cursor.y = - ((event.clientY - rect.top) / canvas.clientHeight) * 2 + 1;
});

// Renderer
const renderer = new THREE.WebGLRenderer({
    canvas: canvas,
    alpha: true,
});
renderer.setClearColor(0x000000, 0);
renderer.setSize(sizes.width, sizes.height)
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))

// Animate
const clock = new THREE.Clock()

const tick = () =>
{
    const elapsedTime = clock.getElapsedTime()

    // Render
    renderer.render(scene, camera)

    camera.position.x = cursor.x
    camera.position.y = cursor.y
    camera.lookAt(dumbbell.position)

    // Call tick again on the next frame
    window.requestAnimationFrame(tick)
}

tick()