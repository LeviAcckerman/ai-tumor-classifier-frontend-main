import React, { useRef, useEffect } from 'react';
import * as THREE from 'three';

const Brain3D = () => {
  const mountRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<THREE.Scene>();
  const rendererRef = useRef<THREE.WebGLRenderer>();
  const brainRef = useRef<THREE.Group>();
  const animationRef = useRef<number>();

  useEffect(() => {
    if (!mountRef.current) return;

    // Scene setup
    const scene = new THREE.Scene();
    sceneRef.current = scene;

    // Camera setup
    const camera = new THREE.PerspectiveCamera(
      75,
      window.innerWidth / window.innerHeight,
      0.1,
      1000
    );
    camera.position.set(0, 0, 8);

    // Renderer setup
    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setClearColor(0x000000, 0);
    rendererRef.current = renderer;
    mountRef.current.appendChild(renderer.domElement);

    // Create brain model
    const brainGroup = new THREE.Group();
    brainRef.current = brainGroup;

    // Main brain structure
    const brainGeometry = new THREE.SphereGeometry(2, 64, 64);
    
    // Create a more organic brain shape
    const vertices = brainGeometry.attributes.position.array;
    for (let i = 0; i < vertices.length; i += 3) {
      const x = vertices[i];
      const y = vertices[i + 1];
      const z = vertices[i + 2];
      
      // Add noise for organic shape
      const noise = (Math.sin(x * 2) + Math.cos(y * 2) + Math.sin(z * 2)) * 0.1;
      vertices[i] += noise;
      vertices[i + 1] += noise * 0.5;
      vertices[i + 2] += noise;
    }
    brainGeometry.attributes.position.needsUpdate = true;
    brainGeometry.computeVertexNormals();

    const brainMaterial = new THREE.MeshPhongMaterial({
      color: 0x4338ca,
      transparent: true,
      opacity: 0.8,
      shininess: 100,
      emissive: 0x1e1b4b,
      emissiveIntensity: 0.2
    });

    const brainMesh = new THREE.Mesh(brainGeometry, brainMaterial);
    brainGroup.add(brainMesh);

    // Brain hemispheres with different colors
    const leftHemisphereGeometry = new THREE.SphereGeometry(1.2, 32, 32, 0, Math.PI);
    const leftHemisphereMaterial = new THREE.MeshPhongMaterial({
      color: 0x06b6d4,
      transparent: true,
      opacity: 0.6,
      emissive: 0x0891b2,
      emissiveIntensity: 0.1
    });
    const leftHemisphere = new THREE.Mesh(leftHemisphereGeometry, leftHemisphereMaterial);
    leftHemisphere.position.x = -0.5;
    brainGroup.add(leftHemisphere);

    const rightHemisphere = leftHemisphere.clone();
    rightHemisphere.material = new THREE.MeshPhongMaterial({
      color: 0x8b5cf6,
      transparent: true,
      opacity: 0.6,
      emissive: 0x7c3aed,
      emissiveIntensity: 0.1
    });
    rightHemisphere.position.x = 0.5;
    rightHemisphere.rotation.y = Math.PI;
    brainGroup.add(rightHemisphere);

    // Neural pathways
    const pathwayMaterial = new THREE.LineBasicMaterial({
      color: 0x00d4ff,
      transparent: true,
      opacity: 0.3
    });

    for (let i = 0; i < 50; i++) {
      const points = [];
      for (let j = 0; j < 10; j++) {
        points.push(new THREE.Vector3(
          (Math.random() - 0.5) * 4,
          (Math.random() - 0.5) * 4,
          (Math.random() - 0.5) * 4
        ));
      }
      
      const curve = new THREE.CatmullRomCurve3(points);
      const tubeGeometry = new THREE.TubeGeometry(curve, 20, 0.01, 8, false);
      const tube = new THREE.Mesh(tubeGeometry, new THREE.MeshBasicMaterial({
        color: 0x00d4ff,
        transparent: true,
        opacity: 0.2
      }));
      brainGroup.add(tube);
    }

    // Synaptic particles
    const synapseGeometry = new THREE.SphereGeometry(0.02, 8, 8);
    const synapseMaterial = new THREE.MeshBasicMaterial({
      color: 0x10b981,
      transparent: true,
      opacity: 0.8
    });

    for (let i = 0; i < 100; i++) {
      const synapse = new THREE.Mesh(synapseGeometry, synapseMaterial);
      synapse.position.set(
        (Math.random() - 0.5) * 5,
        (Math.random() - 0.5) * 5,
        (Math.random() - 0.5) * 5
      );
      brainGroup.add(synapse);
    }

    scene.add(brainGroup);

    // Lighting
    const ambientLight = new THREE.AmbientLight(0x404040, 0.8);
    scene.add(ambientLight);

    const directionalLight = new THREE.DirectionalLight(0x00d4ff, 1);
    directionalLight.position.set(10, 10, 5);
    scene.add(directionalLight);

    const pointLight1 = new THREE.PointLight(0x8b5cf6, 0.8, 20);
    pointLight1.position.set(-10, -10, 5);
    scene.add(pointLight1);

    const pointLight2 = new THREE.PointLight(0x10b981, 0.6, 15);
    pointLight2.position.set(10, -5, -5);
    scene.add(pointLight2);

    // Animation loop
    const animate = () => {
      animationRef.current = requestAnimationFrame(animate);

      if (brainRef.current) {
        brainRef.current.rotation.y += 0.003;
        brainRef.current.rotation.x = Math.sin(Date.now() * 0.001) * 0.1;
        
        // Breathing effect
        const scale = 1 + Math.sin(Date.now() * 0.002) * 0.05;
        brainRef.current.scale.setScalar(scale);

        // Animate synapses
        brainRef.current.children.forEach((child, index) => {
          if (child instanceof THREE.Mesh && child.geometry instanceof THREE.SphereGeometry && child.geometry.parameters.radius < 0.1) {
            child.position.y += Math.sin(Date.now() * 0.01 + index) * 0.002;
            child.material.opacity = 0.5 + Math.sin(Date.now() * 0.005 + index) * 0.3;
          }
        });
      }

      renderer.render(scene, camera);
    };
    animate();

    // Handle resize
    const handleResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };
    window.addEventListener('resize', handleResize);

    // Mouse interaction
    const handleMouseMove = (event: MouseEvent) => {
      if (brainRef.current) {
        const mouseX = (event.clientX / window.innerWidth) * 2 - 1;
        const mouseY = -(event.clientY / window.innerHeight) * 2 + 1;
        
        brainRef.current.rotation.y += mouseX * 0.005;
        brainRef.current.rotation.x += mouseY * 0.005;
      }
    };
    window.addEventListener('mousemove', handleMouseMove);

    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('mousemove', handleMouseMove);
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
      if (mountRef.current && renderer.domElement) {
        mountRef.current.removeChild(renderer.domElement);
      }
      renderer.dispose();
    };
  }, []);

  return <div ref={mountRef} className="absolute inset-0 z-0" />;
};

export default Brain3D;