import * as THREE from 'https://unpkg.com/three@0.160.0/build/three.module.js';

// --- Global Loading Manager ---
const loadingManager = new THREE.LoadingManager();
const loaderProgress = document.querySelector('.loader-progress');
const loaderElement = document.getElementById('loader');

loadingManager.onProgress = (url, itemsLoaded, itemsTotal) => {
    const progress = (itemsLoaded / itemsTotal) * 100;
    if (loaderProgress) loaderProgress.style.width = `${progress}%`;
};

loadingManager.onLoad = () => {
    setTimeout(() => {
        if (loaderElement) {
            loaderElement.classList.add('fade-out');
        }
    }, 500);
};

// Texture Loader
const textureLoader = new THREE.TextureLoader(loadingManager);

// --- Load Textures ---
const textures = {
    teak: textureLoader.load('assets/wood_teak.png'),
    walnut: textureLoader.load('assets/wood_walnut.png'),
    marble: textureLoader.load('assets/laminate_marble.png'),
    door: textureLoader.load('assets/door_design.png'),
    kitchen: textureLoader.load('assets/kitchen_acc.png')
};

// Configure textures
Object.values(textures).forEach(tex => {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.colorspace = THREE.SRGBColorSpace;
});
// Set repeat for wood and marble to look natural
textures.teak.repeat.set(1, 1);
textures.walnut.repeat.set(1, 1);
textures.marble.repeat.set(1, 1);

// ==========================================
// SCENE 1: SCROLL-INTERACTIVE BACKGROUND
// ==========================================
const bgCanvas = document.getElementById('bg-canvas');
const bgScene = new THREE.Scene();

// Camera
const bgCamera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 100);
bgCamera.position.z = 8;

// Renderer
const bgRenderer = new THREE.WebGLRenderer({
    canvas: bgCanvas,
    alpha: true,
    antialias: true
});
bgRenderer.setSize(window.innerWidth, window.innerHeight);
bgRenderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

// Lights
const bgAmbientLight = new THREE.AmbientLight(0xffffff, 0.4);
bgScene.add(bgAmbientLight);

const bgDirLight = new THREE.DirectionalLight(0xffffff, 1.2);
bgDirLight.position.set(5, 5, 5);
bgScene.add(bgDirLight);

const bgPointLight = new THREE.PointLight(0xd4af37, 2, 15);
bgPointLight.position.set(-3, -2, 2);
bgScene.add(bgPointLight);

// Create 3D Objects for background
// 1. Floating Plywood Panel
const plywoodGeo = new THREE.BoxGeometry(2.2, 3.2, 0.08);
const plywoodMat = new THREE.MeshStandardMaterial({
    map: textures.teak,
    roughness: 0.7,
    metalness: 0.1
});
const plywoodMesh = new THREE.Mesh(plywoodGeo, plywoodMat);
plywoodMesh.position.set(2.5, 0.5, 0);
plywoodMesh.rotation.set(0.2, -0.4, 0.1);
bgScene.add(plywoodMesh);

// 2. Floating Fancy Door
const doorGeo = new THREE.BoxGeometry(2.0, 3.8, 0.1);
const doorMat = new THREE.MeshStandardMaterial({
    map: textures.door,
    roughness: 0.5,
    metalness: 0.1
});
const doorMesh = new THREE.Mesh(doorGeo, doorMat);
doorMesh.position.set(-3.5, -4, -1);
doorMesh.rotation.set(0.1, 0.5, -0.1);
bgScene.add(doorMesh);

// 3. Floating Laminate Panel
const laminateGeo = new THREE.BoxGeometry(1.8, 2.8, 0.06);
const laminateMat = new THREE.MeshStandardMaterial({
    map: textures.marble,
    roughness: 0.2,
    metalness: 0.1
});
const laminateMesh = new THREE.Mesh(laminateGeo, laminateMat);
laminateMesh.position.set(3, -9, -1.5);
laminateMesh.rotation.set(-0.2, -0.6, 0.2);
bgScene.add(laminateMesh);

// 4. Floating Hardware Handle (Gold bar)
const handleGroup = new THREE.Group();
const barGeo = new THREE.CylinderGeometry(0.06, 0.06, 2.5, 16);
const goldMat = new THREE.MeshStandardMaterial({
    color: 0xd4af37,
    metalness: 0.9,
    roughness: 0.2
});
const barMesh = new THREE.Mesh(barGeo, goldMat);
handleGroup.add(barMesh);

const bracketGeo = new THREE.CylinderGeometry(0.04, 0.04, 0.4, 16);
const b1 = new THREE.Mesh(bracketGeo, goldMat);
b1.rotation.x = Math.PI / 2;
b1.position.set(0, 0.8, -0.2);
const b2 = b1.clone();
b2.position.y = -0.8;
handleGroup.add(b1);
handleGroup.add(b2);

handleGroup.position.set(-2.5, -13, -1);
handleGroup.rotation.set(0.4, 0.4, 0.2);
bgScene.add(handleGroup);

// Keep reference of all meshes to animate on scroll
const floatingMeshes = [
    { mesh: plywoodMesh, startY: 0.5, startRotX: 0.2, startRotY: -0.4, speed: 0.001 },
    { mesh: doorMesh, startY: -4, startRotX: 0.1, startRotY: 0.5, speed: 0.0012 },
    { mesh: laminateMesh, startY: -9, startRotX: -0.2, startRotY: -0.6, speed: 0.0008 },
    { mesh: handleGroup, startY: -13, startRotX: 0.4, startRotY: 0.4, speed: 0.0015 }
];

// Scroll Handling
let scrollY = window.scrollY;
let targetScrollY = window.scrollY;

window.addEventListener('scroll', () => {
    targetScrollY = window.scrollY;
});

// Parallax scroll on CSS background image
const body = document.body;
body.style.background = `linear-gradient(rgba(237, 232, 208, 0.85), rgba(227, 221, 195, 0.92)), url('assets/hero_bg.png')`;
body.style.backgroundSize = 'cover';
body.style.backgroundAttachment = 'fixed';
body.style.backgroundPosition = 'center';

// Responsive Resize
window.addEventListener('resize', () => {
    // Resize Scene 1
    bgCamera.aspect = window.innerWidth / window.innerHeight;
    bgCamera.updateProjectionMatrix();
    bgRenderer.setSize(window.innerWidth, window.innerHeight);

    // Adjust mesh coordinates based on width for mobile layout
    if (window.innerWidth < 768) {
        plywoodMesh.position.x = 0;
        plywoodMesh.position.y = 1.8;
        doorMesh.position.x = 0;
        laminateMesh.position.x = 0;
        handleGroup.position.x = 0;
    } else {
        plywoodMesh.position.x = 2.5;
        plywoodMesh.position.y = 0.5;
        doorMesh.position.x = -3.5;
        laminateMesh.position.x = 3;
        handleGroup.position.x = -2.5;
    }
});

// Initial layout check
if (window.innerWidth < 768) {
    plywoodMesh.position.x = 0;
    plywoodMesh.position.y = 1.8;
    doorMesh.position.x = 0;
    laminateMesh.position.x = 0;
    handleGroup.position.x = 0;
}


// ==========================================
// SCENE 2: INTERACTIVE 3D MATERIAL STUDIO
// ==========================================
const visCanvas = document.getElementById('visualizer-canvas');
const visScene = new THREE.Scene();

// Camera
const visCamera = new THREE.PerspectiveCamera(40, visCanvas.clientWidth / visCanvas.clientHeight, 0.1, 100);
visCamera.position.set(0, 0, 6.2);

// Renderer
const visRenderer = new THREE.WebGLRenderer({
    canvas: visCanvas,
    antialias: true
});
visRenderer.setSize(visCanvas.clientWidth, visCanvas.clientHeight);
visRenderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
visRenderer.shadowMap.enabled = true;
visRenderer.shadowMap.type = THREE.PCFSoftShadowMap;

// Lights
const visAmbient = new THREE.AmbientLight(0xffffff, 0.6);
visScene.add(visAmbient);

const visDirLight = new THREE.DirectionalLight(0xffffff, 1.0);
visDirLight.position.set(4, 5, 4);
visDirLight.castShadow = true;
visDirLight.shadow.mapSize.width = 1024;
visDirLight.shadow.mapSize.height = 1024;
visDirLight.shadow.bias = -0.001;
visScene.add(visDirLight);

const visPointLight = new THREE.PointLight(0xffe28a, 0.8, 10);
visPointLight.position.set(-3, -1, 3);
visScene.add(visPointLight);

// Visualizer Model Group
const visualizerGroup = new THREE.Group();
visScene.add(visualizerGroup);

// Cabinet Box / Door Base
const cabinetGeo = new THREE.BoxGeometry(2.2, 4.0, 0.18);

// Predefined Materials
const cabinetMaterials = {
    teak: new THREE.MeshStandardMaterial({
        map: textures.teak,
        roughness: 0.65,
        metalness: 0.05
    }),
    walnut: new THREE.MeshStandardMaterial({
        map: textures.walnut,
        roughness: 0.6,
        metalness: 0.05
    }),
    marble: new THREE.MeshStandardMaterial({
        map: textures.marble,
        roughness: 0.15,
        metalness: 0.15
    }),
    forest: new THREE.MeshStandardMaterial({
        color: 0x1b3d2f,
        roughness: 0.85,
        metalness: 0.1
    })
};

const handleMaterials = {
    gold: new THREE.MeshStandardMaterial({
        color: 0xd4af37,
        metalness: 0.95,
        roughness: 0.22,
        name: 'gold'
    }),
    chrome: new THREE.MeshStandardMaterial({
        color: 0xdddddd,
        metalness: 0.95,
        roughness: 0.12,
        name: 'chrome'
    }),
    black: new THREE.MeshStandardMaterial({
        color: 0x181818,
        metalness: 0.3,
        roughness: 0.75,
        name: 'black'
    })
};

// Create main cabinet door mesh
const cabinetMesh = new THREE.Mesh(cabinetGeo, cabinetMaterials.teak);
cabinetMesh.castShadow = true;
cabinetMesh.receiveShadow = true;
visualizerGroup.add(cabinetMesh);

// Create cabinet handle assembly
const cabinetHandleGroup = new THREE.Group();

const mainHandleBarGeo = new THREE.CylinderGeometry(0.04, 0.04, 1.4, 32);
const mainHandleBar = new THREE.Mesh(mainHandleBarGeo, handleMaterials.gold);
mainHandleBar.castShadow = true;
cabinetHandleGroup.add(mainHandleBar);

const handlePostGeo = new THREE.CylinderGeometry(0.035, 0.035, 0.3, 16);
const post1 = new THREE.Mesh(handlePostGeo, handleMaterials.gold);
post1.rotation.x = Math.PI / 2;
post1.position.set(0, 0.5, -0.15);
post1.castShadow = true;

const post2 = post1.clone();
post2.position.y = -0.5;

cabinetHandleGroup.add(post1);
cabinetHandleGroup.add(post2);

// Position handle group on door face (slightly offset to the right side of the door)
cabinetHandleGroup.position.set(0.7, 0, 0.2);
visualizerGroup.add(cabinetHandleGroup);

// Rotation Logic for Visualizer Scene
let isDragging = false;
let previousMousePosition = { x: 0, y: 0 };
let targetRotY = 0;
let targetRotX = 0;

// Mouse Drag Events
const handleMouseDown = () => { isDragging = true; };
const handleMouseMove = (e, clientX, clientY) => {
    if (!isDragging) return;
    const deltaX = clientX - previousMousePosition.x;
    const deltaY = clientY - previousMousePosition.y;

    targetRotY += deltaX * 0.007;
    // Cap vertical rotation to avoid flipping the box
    targetRotX = Math.max(-0.6, Math.min(0.6, targetRotX + deltaY * 0.007));
    
    previousMousePosition = { x: clientX, y: clientY };
};
const handleMouseUp = () => { isDragging = false; };

// Desktop Event Listeners
visCanvas.addEventListener('mousedown', (e) => {
    isDragging = true;
    previousMousePosition = { x: e.clientX, y: e.clientY };
});
visCanvas.addEventListener('mousemove', (e) => {
    handleMouseMove(e, e.clientX, e.clientY);
});
window.addEventListener('mouseup', handleMouseUp);

// Touch Event Listeners (Mobile support)
visCanvas.addEventListener('touchstart', (e) => {
    isDragging = true;
    previousMousePosition = { x: e.touches[0].clientX, y: e.touches[0].clientY };
});
visCanvas.addEventListener('touchmove', (e) => {
    if (e.touches.length > 0) {
        handleMouseMove(e, e.touches[0].clientX, e.touches[0].clientY);
    }
});
window.addEventListener('touchend', handleMouseUp);

// UI Button Handlers
const finishButtons = document.querySelectorAll('#cabinet-finishes .option-btn');
finishButtons.forEach(btn => {
    btn.addEventListener('click', () => {
        finishButtons.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        const val = btn.getAttribute('data-value');
        cabinetMesh.material = cabinetMaterials[val];
    });
});

const handleButtons = document.querySelectorAll('#handle-finishes .option-btn');
handleButtons.forEach(btn => {
    btn.addEventListener('click', () => {
        handleButtons.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        const val = btn.getAttribute('data-value');
        
        // Update both the bar and the posts
        mainHandleBar.material = handleMaterials[val];
        post1.material = handleMaterials[val];
        post2.material = handleMaterials[val];
    });
});

// Reset Camera Button
const resetCamBtn = document.getElementById('reset-3d-cam');
if (resetCamBtn) {
    resetCamBtn.addEventListener('click', () => {
        targetRotX = 0;
        targetRotY = 0;
        visCamera.position.set(0, 0, 6.2);
    });
}

// Visualizer Resizing
const resizeVisualizer = () => {
    const width = visCanvas.parentElement.clientWidth;
    const height = visCanvas.parentElement.clientHeight;
    visCamera.aspect = width / height;
    visCamera.updateProjectionMatrix();
    visRenderer.setSize(width, height);
};
const resizeObserver = new ResizeObserver(() => resizeVisualizer());
resizeObserver.observe(visCanvas.parentElement);


// ==========================================
// SCROLL-TRIGGERED SECTION INDICATORS
// ==========================================
const sections = document.querySelectorAll('section');
const navLinks = document.querySelectorAll('.nav-link');

const updateActiveNav = () => {
    let currentSectionId = 'hero';
    sections.forEach(section => {
        const top = section.offsetTop - 150;
        const height = section.offsetHeight;
        if (window.scrollY >= top && window.scrollY < top + height) {
            currentSectionId = section.getAttribute('id');
        }
    });

    navLinks.forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('href') === `#${currentSectionId}`) {
            link.classList.add('active');
        }
    });
};
window.addEventListener('scroll', updateActiveNav);

// Mobile Nav Toggle
const mobileToggle = document.getElementById('mobile-toggle');
const navbar = document.getElementById('navbar');

if (mobileToggle && navbar) {
    mobileToggle.addEventListener('click', () => {
        mobileToggle.classList.toggle('active');
        navbar.classList.toggle('active');
    });

    // Close mobile menu on link click
    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            mobileToggle.classList.remove('active');
            navbar.classList.remove('active');
        });
    });
}

// Form handling moved to index.html with fetch logic


// ==========================================
// ANIMATION LOOP
// ==========================================
const clock = new THREE.Clock();

const animate = () => {
    requestAnimationFrame(animate);

    const elapsedTime = clock.getElapsedTime();

    // 1. Scene 1 (Background Canvas)
    // Lerp scroll position for smooth kinetic scrolling
    scrollY += (targetScrollY - scrollY) * 0.08;

    // Map scroll values to 3D background positions and camera focus
    // Floating animations combined with scroll adjustments
    floatingMeshes.forEach((item, index) => {
        const mesh = item.mesh;
        
        // Base rotational oscillation
        mesh.rotation.y = item.startRotY + Math.sin(elapsedTime * 0.5 + index) * 0.15;
        mesh.rotation.x = item.startRotX + Math.cos(elapsedTime * 0.4 + index) * 0.1;

        // Scroll mapping: shift positions vertically based on scrollY
        // Convert screen pixel scroll into webgl units (scale factor ~ 0.008)
        mesh.position.y = item.startY + scrollY * 0.0085;
    });

    // Subtly move camera slightly on mouse movement or scroll for parallax depth
    bgCamera.position.y = -scrollY * 0.001;

    bgRenderer.render(bgScene, bgCamera);

    // 2. Scene 2 (Visualizer Canvas)
    // Smoothly interpolate cabinet rotation towards target
    visualizerGroup.rotation.y += (targetRotY - visualizerGroup.rotation.y) * 0.1;
    visualizerGroup.rotation.x += (targetRotX - visualizerGroup.rotation.x) * 0.1;

    // Slow idle spin of cabinet when not dragging
    if (!isDragging) {
        targetRotY += 0.0015;
    }

    visRenderer.render(visScene, visCamera);
};

// Start Loop
animate();
resizeVisualizer();
