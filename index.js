
const navbar = document.getElementById('navbar');
const navLinks = document.getElementById('navLinks');
const menuBtn = document.getElementById('menuBtn');
const links = document.querySelectorAll('.nav-links a');

menuBtn.addEventListener('click', () => navLinks.classList.toggle('open'));
links.forEach(link => link.addEventListener('click', () => navLinks.classList.remove('open')));

const canvas = document.getElementById('three-canvas');
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.z = 6;

const renderer = new THREE.WebGLRenderer({canvas, antialias: true, alpha: true});
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

const mainObject = new THREE.Mesh(
  new THREE.IcosahedronGeometry(1.45, 1),
  new THREE.MeshStandardMaterial({color: 0x7cf7ff, wireframe: true, transparent: true, opacity: 0.78})
);
scene.add(mainObject);

const innerObject = new THREE.Mesh(
  new THREE.TorusKnotGeometry(0.55, 0.16, 120, 16),
  new THREE.MeshStandardMaterial({color: 0xff5fa2, wireframe: true, transparent: true, opacity: 0.65})
);
scene.add(innerObject);

const pointLight = new THREE.PointLight(0x7cf7ff, 1.6);
pointLight.position.set(4, 4, 6);
scene.add(pointLight);

const pinkLight = new THREE.PointLight(0xff5fa2, 1.1);
pinkLight.position.set(-5, -2, 5);
scene.add(pinkLight);

scene.add(new THREE.AmbientLight(0xffffff, 0.35));

const particleCount = 800;
const particleGeometry = new THREE.BufferGeometry();
const particlePositions = new Float32Array(particleCount * 3);
for (let i = 0; i < particleCount * 3; i++) particlePositions[i] = (Math.random() - 0.5) * 18;
particleGeometry.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3));
const particles = new THREE.Points(particleGeometry, new THREE.PointsMaterial({color: 0xffffff, size: 0.018, transparent: true, opacity: 0.72}));
scene.add(particles);

let scrollY = window.scrollY, targetScrollY = window.scrollY, mouseX = 0, mouseY = 0;

window.addEventListener('scroll', () => {
  targetScrollY = window.scrollY;
  navbar.classList.toggle('scrolled', window.scrollY > 40);
  updateActiveNav();
  updateScrollFade();
});

window.addEventListener('mousemove', e => {
  mouseX = (e.clientX / window.innerWidth - 0.5) * 2;
  mouseY = (e.clientY / window.innerHeight - 0.5) * 2;
  const light = document.querySelector('.cursor-light');
  light.style.left = e.clientX + 'px';
  light.style.top = e.clientY + 'px';
});

const observer = new IntersectionObserver(entries => {
  entries.forEach(entry => { if (entry.isIntersecting) entry.target.classList.add('show'); });
}, {threshold: 0.18});

document.querySelectorAll('.fade-item').forEach(item => observer.observe(item));

function updateScrollFade() {
  document.querySelectorAll('.scroll-fade').forEach(item => {
    const rect = item.getBoundingClientRect();
    const wh = window.innerHeight;
    let fade = 1 - Math.abs(rect.top + rect.height / 2 - wh / 2) / (wh * 0.75);
    fade = Math.max(0.12, Math.min(1, fade));
    item.style.opacity = fade;
    item.style.transform = `translateY(${(1 - fade) * 45}px) scale(${0.96 + fade * 0.04})`;
  });
}

function updateActiveNav() {
  let current = '';
  document.querySelectorAll('section').forEach(section => {
    if (window.scrollY >= section.offsetTop - 160) current = section.getAttribute('id');
  });
  links.forEach(link => {
    link.classList.toggle('active', link.getAttribute('href') === '#' + current);
  });
}

const contactSection = document.getElementById('contact');
[
  ['Performance', 'Lightweight scroll animations using IntersectionObserver and requestAnimationFrame.'],
  ['Creative Motion', '3D objects react to mouse movement and page scrolling.'],
  ['Responsive Design', 'Navbar and content layout adapt nicely on mobile screens.']
].forEach((data, index) => {
  const section = document.createElement('section');
  section.innerHTML = `
    <div class="content">
      <div class="scroll-fade">
        <span class="tag fade-item">Loop Section ${index + 1}</span>
        <h2 class="fade-item">${data[0]}</h2>
        <p class="fade-item">${data[1]}</p>
      </div>
      <div class="glass-card fade-item">
        <h3>Infinite Scroll Block</h3>
        <p>You can duplicate this pattern again and again to make a long immersive website.</p>
      </div>
    </div>`;
  document.body.insertBefore(section, contactSection);
});

document.querySelectorAll('.fade-item').forEach(item => observer.observe(item));

function animate() {
  requestAnimationFrame(animate);
  scrollY += (targetScrollY - scrollY) * 0.08;
  const scrollProgress = scrollY / (document.body.scrollHeight - window.innerHeight);

  mainObject.rotation.x += 0.005;
  mainObject.rotation.y += 0.008;
  mainObject.position.y = Math.sin(scrollProgress * Math.PI * 4) * 0.8;
  mainObject.position.x = mouseX * 0.45;

  innerObject.rotation.x -= 0.01;
  innerObject.rotation.y += 0.012;
  innerObject.position.x = -mouseX * 0.35;
  innerObject.position.y = -mouseY * 0.25;

  particles.rotation.y += 0.0008;
  particles.rotation.x = scrollProgress * 1.8;

  camera.position.z = 6 - scrollProgress * 1.5;
  camera.position.x += (mouseX * 0.35 - camera.position.x) * 0.04;
  camera.position.y += (-mouseY * 0.35 - camera.position.y) * 0.04;
  camera.lookAt(scene.position);

  renderer.render(scene, camera);
}

animate();
updateScrollFade();
updateActiveNav();

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
});
