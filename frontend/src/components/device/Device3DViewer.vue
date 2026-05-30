<template>
  <div class="device-3d-viewer">
    <div ref="canvasRef" class="canvas-container">
      <el-loading v-model="isLoading" text="加载带PBR贴图的显微镜模型..." background />
      <div class="error" v-if="loadError">
        <el-icon color="#f56c6c"><WarningFilled /></el-icon>
        <p>{{ errorMessage }}</p>
        <el-button type="text" @click="reloadModel">重新加载</el-button>
      </div>
    </div>

    <el-card class="info-panel">
      <h3>显微镜PBR模型控制</h3>
      <p>模型状态：{{ modelStatus }}</p>
      <div class="controls">
        <el-button @click="resetView">重置视角</el-button>
        <el-button @click="toggleWireframe">
          {{ showWireframe ? '隐藏线框' : '显示线框' }}
        </el-button>
      </div>
    </el-card>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls';
import { FBXLoader } from 'three/examples/jsm/loaders/FBXLoader';
import { TextureLoader } from 'three';
import { ElMessage, ElLoading } from 'element-plus';
import { WarningFilled } from '@element-plus/icons-vue';

// 状态管理
const canvasRef = ref(null);
const isLoading = ref(true);
const loadError = ref(false);
const errorMessage = ref('');
const showWireframe = ref(false);
const modelStatus = ref('加载中...');

// Three.js核心对象
let scene, camera, renderer, controls, model, animateId, fbxLoader, textureLoader;

// 初始化3D场景（整合PBR贴图）
const init3DScene = async () => {
  try {
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0xf8f9fa);

    // 相机配置
    camera = new THREE.PerspectiveCamera(
      60,
      canvasRef.value.clientWidth / canvasRef.value.clientHeight,
      0.1,
      1000
    );
    camera.position.set(0, 5, 10);
    camera.lookAt(0, 0, 0);

    // 渲染器
    renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(canvasRef.value.clientWidth, canvasRef.value.clientHeight);
    canvasRef.value.appendChild(renderer.domElement);

    // 轨道控制器
    controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;

    // 光源配置（PBR材质必备）
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.7);
    scene.add(ambientLight);
    const directionalLight = new THREE.DirectionalLight(0xffffff, 1.0);
    directionalLight.position.set(10, 15, 10);
    scene.add(directionalLight);

    // 初始化加载器
    fbxLoader = new FBXLoader();
    textureLoader = new TextureLoader();

    // 加载FBX模型
    model = await fbxLoader.loadAsync('/models/显微镜.fbx');

    // 加载Substance Painter导出的PBR纹理（严格匹配文件命名）
    const baseColorMap = await textureLoader.loadAsync('/models/xianweijing_xianweijing_high_BaseColor.png');
    const normalMap = await textureLoader.loadAsync('/models/xianweijing_xianweijing_high_Normal.png');
    const roughnessMap = await textureLoader.loadAsync('/models/xianweijing_xianweijing_high_Roughness.png');
    const metallicMap = await textureLoader.loadAsync('/models/xianweijing_xianweijing_high_Metallic.png');
    const aoMap = await textureLoader.loadAsync('/models/xianweijing_xianweijing_high_AO.png');

    // 遍历模型所有Mesh，强制替换为Three.js PBR材质
    model.traverse((child) => {
      if (child.isMesh) {
        // 创建标准PBR材质
        const material = new THREE.MeshStandardMaterial({
          map: baseColorMap,          // 基础颜色贴图
          normalMap: normalMap,      // 法线贴图
          roughnessMap: roughnessMap, // 粗糙度贴图
          metalnessMap: metallicMap, // 金属度贴图
          aoMap: aoMap,              // 环境光遮蔽贴图
          aoMapIntensity: 1.0,       // AO强度
          roughness: 1.0,            // 基础粗糙度（由贴图控制）
          metalness: 1.0,            // 基础金属度（由贴图控制）
          wireframe: showWireframe.value // 线框模式（调试用）
        });
        child.material = material;

        // 确保UV2存在（AO贴图依赖第二套UV坐标）
        if (!child.geometry.attributes.uv2) {
          child.geometry.setAttribute('uv2', new THREE.BufferAttribute(child.geometry.attributes.uv.array, 2));
        }

        // 阴影配置
        child.castShadow = true;
        child.receiveShadow = true;
      }
    });

    // 模型缩放与位置（根据实际模型大小微调）
    model.scale.set(0.1, 0.1, 0.1); 
    model.position.set(0, 0, 0);
    scene.add(model);

    // 辅助网格（帮助判断模型位置）
    const gridHelper = new THREE.GridHelper(20, 20);
    scene.add(gridHelper);

    // 动画循环
    const animate = () => {
      animateId = requestAnimationFrame(animate);
      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    // 加载成功反馈
    isLoading.value = false;
    modelStatus.value = '加载成功（PBR贴图已强制应用）';
    ElMessage.success('显微镜模型与PBR贴图加载成功，可拖拽旋转观察');

  } catch (err) {
    isLoading.value = false;
    loadError.value = true;
    modelStatus.value = '加载失败';
    console.error('模型加载失败详情：', err);

    // 容错处理：分场景提示
    if (err.message && err.message.includes('Failed to load texture')) {
      errorMessage.value = '贴图加载失败，请检查/models目录下的贴图文件是否存在且命名与代码完全一致（如xianweijing_xianweijing_high_BaseColor.png）';
    } else if (err.message && err.message.includes('Cannot find the version number')) {
      errorMessage.value = 'FBX版本不兼容，请在3D Max中重新导出为“FBX 2015”版本，并勾选“嵌入的媒体”';
    } else if (err.message && err.message.includes('404')) {
      errorMessage.value = '模型或贴图文件未找到，请检查路径是否正确';
    } else {
      errorMessage.value = '加载失败：' + (err.message || '未知错误');
    }
  }
};

// 切换线框模式（调试材质用）
const toggleWireframe = () => {
  showWireframe.value = !showWireframe.value;
  if (model) {
    model.traverse((child) => {
      if (child.isMesh && child.material) {
        child.material.wireframe = showWireframe.value;
      }
    });
  }
};

// 重置视角
const resetView = () => {
  if (camera && controls) {
    camera.position.set(0, 5, 10);
    camera.lookAt(0, 0, 0);
    controls.reset();
  }
};

// 重新加载模型
const reloadModel = () => {
  loadError.value = false;
  isLoading.value = true;
  init3DScene();
};

// 窗口大小适配
const onWindowResize = () => {
  if (camera && renderer) {
    camera.aspect = canvasRef.value.clientWidth / canvasRef.value.clientHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(canvasRef.value.clientWidth, canvasRef.value.clientHeight);
  }
};

// 生命周期管理
onMounted(() => {
  if (canvasRef.value) {
    init3DScene();
    window.addEventListener('resize', onWindowResize);
  }
});

onUnmounted(() => {
  window.removeEventListener('resize', onWindowResize);
  if (animateId) cancelAnimationFrame(animateId);
  if (renderer) renderer.dispose();
  if (controls) controls.dispose();
});
</script>

<style scoped>
.device-3d-viewer {
  display: flex;
  gap: 20px;
  padding: 20px;
}
.canvas-container {
  flex: 1;
  height: 500px;
  border: 1px solid #ddd;
  position: relative;
}
.error {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  text-align: center;
  color: #f56c6c;
}
.info-panel {
  width: 300px;
}
.controls {
  margin-top: 20px;
  display: flex;
  gap: 10px;
}
</style>