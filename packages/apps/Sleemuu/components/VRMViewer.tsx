import * as DocumentPicker from "expo-document-picker";
import * as FileSystem from "expo-file-system";
import React, { useEffect, useState } from "react";
import { ActivityIndicator, Alert, Text, TouchableOpacity, View } from "react-native";
import { WebView } from "react-native-webview";

type Props = {
	controllerId?: string;
};

export default function VRMViewer({ controllerId }: Props) {
  console.log("VRMViewer: Component rendered with props:", { controllerId });

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [webViewRef, setWebViewRef] = useState<WebView | null>(null);
  const [vrmData, setVrmData] = useState<string | null>(null);
  const [webViewLoaded, setWebViewLoaded] = useState(false);

  // VRMファイルを読み込む
	useEffect(() => {
    loadDefaultVRM();
	}, []);

  const loadDefaultVRM = async () => {
    try {
      console.log("Loading default VRM file...");
      
      // アセットファイルの存在確認を試行
      const assetPath = FileSystem.bundleDirectory + "assets/avatar.vrm";
      console.log("Checking asset path:", assetPath);
      
      try {
        const assetInfo = await FileSystem.getInfoAsync(assetPath);
        console.log("Asset info:", assetInfo);
        
        if (assetInfo.exists) {
          // ドキュメントディレクトリにコピー
          const vrmUri = FileSystem.documentDirectory + "avatar.vrm";
          console.log("Copying to:", vrmUri);
          
          await FileSystem.copyAsync({
            from: assetPath,
            to: vrmUri
          });
          
          console.log("VRM file copied successfully");
          
          // ファイルをBase64で読み込み
          const base64Data = await FileSystem.readAsStringAsync(vrmUri, {
            encoding: FileSystem.EncodingType.Base64
          });
          
          console.log("VRM file loaded, size:", base64Data.length);
          setVrmData(base64Data);
          setIsLoading(false);
        return;
    }
      } catch (assetError) {
        console.log("Asset file not accessible:", assetError);
      }
      
      // アセットファイルが利用できない場合は、WebViewでオンラインVRMを読み込む
      console.log("Asset file not available, will load online VRM");
      setIsLoading(false);
      
    } catch (error) {
      console.error("Error loading VRM file:", error);
      
      // エラーの詳細をログ出力
      if (error instanceof Error) {
        console.error("Error details:", error.message);
        console.error("Error stack:", error.stack);
      }
      
      console.log("Falling back to online VRM loading");
      setIsLoading(false);
    }
  };

  // VRMビューアーのHTMLコンテンツ（シンプル版）
  const vrmViewerHTML = `
    <!DOCTYPE html>
    <html>
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>VRM Viewer</title>
        <style>
            body {
                margin: 0;
                padding: 0;
                background: #1a1a1a;
                font-family: Arial, sans-serif;
                overflow: hidden;
            }
            #container {
                width: 100vw;
                height: 100vh;
                display: flex;
                justify-content: center;
                align-items: center;
                background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            }
            #canvas-container {
                width: 100%;
                height: 100%;
                position: relative;
            }
            #loading {
                position: absolute;
                top: 50%;
                left: 50%;
                transform: translate(-50%, -50%);
                color: white;
                font-size: 18px;
                z-index: 10;
            }
            #error {
                position: absolute;
                top: 50%;
                left: 50%;
                transform: translate(-50%, -50%);
                color: #ff6b6b;
                font-size: 16px;
                text-align: center;
                z-index: 10;
            }
            #info {
                position: absolute;
                top: 20px;
                left: 20px;
                color: white;
                font-size: 14px;
                z-index: 10;
                background: rgba(0,0,0,0.5);
                padding: 10px;
                border-radius: 5px;
            }
            canvas {
                display: block;
                width: 100%;
                height: 100%;
            }
        </style>
    </head>
    <body>
                          <div id="container">
                      <div id="loading">Loading VRM Viewer...</div>
                      <div id="error" style="display: none;"></div>
                      <div id="info">VRM Viewer Ready - Tap Load VRM to select file</div>
                      <canvas id="renderCanvas"></canvas>
                  </div>

        <script>
            // 初期化確認
            console.log('WebView script started - checking basic functionality');
            
            // 基本的な変数
            let scene, camera, renderer, mixer, clock;
            let vrmDataReceived = false;
            let lookAtTarget = null;

                        function initVRMViewer() {
                try {
                    console.log('Initializing VRM Viewer...');
                    
                    // 要素の存在確認
                    const canvas = document.getElementById('renderCanvas');
                    const loading = document.getElementById('loading');
                    const error = document.getElementById('error');
                    const info = document.getElementById('info');

                    if (!canvas) {
                        throw new Error('Canvas element not found');
                    }
                    
                    if (!loading) {
                        throw new Error('Loading element not found');
                    }
                    
                    if (!info) {
                        throw new Error('Info element not found');
                    }
                    
                    console.log('All DOM elements found, proceeding with initialization...');
                    
                    // シンプルな初期化（Three.jsなし）
                    console.log('Using simple initialization without Three.js...');
                    
                    // ローディング完了
                    console.log('Hiding loading indicator...');
                    loading.style.display = 'none';
                    
                    console.log('Updating info text...');
                    info.textContent = 'Simple VRM Viewer Ready - Tap Load VRM to select file';
                    
                    // シンプルな背景色を設定
                    canvas.style.backgroundColor = '#87CEEB';
                    
                    console.log('Simple VRM Viewer initialized successfully');
                    
                    // React Nativeに初期化完了を通知
                    if (window.ReactNativeWebView) {
                        window.ReactNativeWebView.postMessage(JSON.stringify({
                            type: 'ready',
                            message: 'VRM Viewer initialized successfully'
                        }));
                    }
                    
                } catch (err) {
                    console.error('VRM Viewer initialization error:', err);
                    const errorElement = document.getElementById('error');
                    const loadingElement = document.getElementById('loading');
                    
                    if (errorElement) {
                        errorElement.textContent = 'VRM Viewer Error: ' + err.message;
                        errorElement.style.display = 'block';
                    }
                    
                    if (loadingElement) {
                        loadingElement.style.display = 'none';
                    }
                    
                    console.log('Falling back to simple display...');
                }
            }

                                        console.log('Simple initialization completed');

                } catch (err) {
                    console.error('VRM Viewer initialization error:', err);
                    document.getElementById('error').textContent = 'VRM Viewer Error: ' + err.message;
                    document.getElementById('error').style.display = 'block';
                    document.getElementById('loading').style.display = 'none';
                    
                    // フォールバック: シンプルなWebGLで立方体を表示
                    createSimpleFallback();
                }
            }

            function loadTestVRM() {
                const info = document.getElementById('info');
                const error = document.getElementById('error');

                info.textContent = 'Loading test VRM from GitHub...';

                // GitHubのテスト用VRMファイルを読み込み
                const testVRMUrl = 'https://raw.githubusercontent.com/vrm-c/UniVRM/master/Tests/Models/Alicia_vrm-0.51/AliciaSolid_vrm-0.51.vrm';

                console.log('Loading test VRM from:', testVRMUrl);

                // まずファイルの存在確認
                fetch(testVRMUrl, { method: 'HEAD' })
                    .then(response => {
                        if (!response.ok) {
                            throw new Error('HTTP ' + response.status + ': ' + response.statusText);
                        }
                        console.log('Test VRM file exists, starting download...');

                        // three-vrmを使用してVRMファイルを読み込み
                        const loader = new THREE.GLTFLoader();
                        loader.load(testVRMUrl, function(gltf) {
                            console.log('Test GLTF loaded successfully, creating VRM...');

                            // VRMを作成
                            THREE.VRM.from(gltf).then((vrm) => {
                                console.log('Test VRM created successfully');

                                // 既存のメッシュをクリア
                                scene.children.forEach(child => {
                                    if (child.type === 'Mesh' && child.name !== 'ground') {
                                        scene.remove(child);
                                    }
                                });

                                const model = vrm.scene;
                                
                                // VRMの向きとスケールを調整
                                model.scale.set(1, 1, 1);
                                model.position.set(0, 0, 0);
                                
                                // VRMの向きを修正（Y軸を上に、Z軸を前に）
                                model.rotation.set(0, 0, 0); // まず回転をリセット
                                
                                // VRMの向きを動的に調整（キーボード入力で制御）
                                window.adjustVRMRotation = function(x, y, z) {
                                    if (model) {
                                        model.rotation.set(x, y, z);
                                        console.log('VRM rotation adjusted to:', x, y, z);
                                    }
                                };
                                
                                // VRMのサイズを調整
                                const box = new THREE.Box3().setFromObject(model);
                                const size = box.getSize(new THREE.Vector3());
                                const maxDim = Math.max(size.x, size.y, size.z);
                                const scale = 2 / maxDim; // 2単位のサイズに正規化
                                model.scale.setScalar(scale);
                                
                                // 地面に合わせて位置調整
                                model.position.y = 0;
                                
                                scene.add(model);
                                
                                // VRMに合わせてカメラを調整
                                const center = box.getCenter(new THREE.Vector3());
                                const distance = maxDim * 2; // VRMの2倍の距離
                                
                                camera.position.set(center.x, center.y + 1, center.z + distance);
                                camera.lookAt(center);
                                camera.updateMatrixWorld();

                                // VRMアニメーションの設定
                                if (vrm.animationManager) {
                                    mixer = vrm.animationManager;
                                    // デフォルトアニメーションを再生
                                    const defaultAnimation = vrm.animationManager.defaultAnimation;
                                    if (defaultAnimation) {
                                        defaultAnimation.play();
                                    }
                                }

                                info.textContent = 'Test VRM loaded successfully! Use keys 1-7 to adjust rotation.';

                                // VRMの更新をアニメーションループに追加
                                window.currentVRM = vrm;

                            }).catch((vrmError) => {
                                console.error('Test VRM creation error:', vrmError);
                                document.getElementById('error').textContent = 'Test VRM Creation Error: ' + vrmError.message;
                                document.getElementById('error').style.display = 'block';
                                info.textContent = 'Failed to create test VRM - showing default cube';
                                createDefaultCube();
                            });

                        }, function(progress) {
                            const percent = Math.round((progress.loaded / progress.total) * 100);
                            info.textContent = 'Loading test VRM: ' + percent + '%';
                            console.log('VRM loading progress:', percent + '%');
                        }, function(error) {
                            console.error('Test VRM loading error:', error);
                            document.getElementById('error').textContent = 'Test VRM Loading Error: ' + error.message;
                            document.getElementById('error').style.display = 'block';
                            info.textContent = 'Failed to load test VRM - showing default cube';
                            createDefaultCube();
                        });
                    })
                    .catch(fetchError => {
                        console.error('Failed to fetch test VRM:', fetchError);
                        document.getElementById('error').textContent = 'Test VRM Fetch Error: ' + fetchError.message;
                        document.getElementById('error').style.display = 'block';
                        info.textContent = 'Failed to fetch test VRM - showing default cube';
                        createDefaultCube();
                    });
            }

                                function loadVRMFromData(base64Data) {
                        const info = document.getElementById('info');
                        const error = document.getElementById('error');

                        if (!base64Data || base64Data.length === 0) {
                            console.error('No VRM data provided');
                            createDefaultCube();
                            return;
                        }

                        info.textContent = 'Loading VRM from data...';

                        try {
                            console.log('VRM data received, size:', base64Data.length);
                            
                            // Base64データをBlobに変換
                            const binaryString = atob(base64Data);
                            const bytes = new Uint8Array(binaryString.length);
                            for (let i = 0; i < binaryString.length; i++) {
                                bytes[i] = binaryString.charCodeAt(i);
                            }
                            const blob = new Blob([bytes], { type: 'application/octet-stream' });
                            const url = URL.createObjectURL(blob);

                            console.log('VRM blob created, size:', bytes.length);

                            // 参考HTMLの方式でVRMファイルを読み込み
                            const loader = new THREE.GLTFLoader();
                            if (typeof THREE_VRM !== 'undefined') {
                                loader.register((parser) => new THREE_VRM.VRMLoaderPlugin(parser));
                            } else {
                                console.warn('THREE_VRM not available, using standard GLTF loading');
                            }
                            
                            loader.load(url, function(gltf) {
                                console.log('GLTF loaded successfully');
                                console.log('GLTF scene:', gltf.scene);
                                console.log('GLTF animations:', gltf.animations);
                                console.log('GLTF userData:', gltf.userData);
                                
                                // VRMオブジェクトの取得（複数の方法を試行）
                                let vrm = null;
                                
                                // 方法1: userDataから取得
                                if (gltf.userData && gltf.userData.vrm) {
                                    vrm = gltf.userData.vrm;
                                    console.log('VRM object found in userData:', vrm);
                                }
                                // 方法2: THREE.VRM.fromを使用
                                else if (typeof THREE.VRM !== 'undefined' && THREE.VRM.from) {
                                    console.log('Using THREE.VRM.from to create VRM object...');
                                    // ここでVRM作成を試行
                                    vrm = gltf; // 一時的にGLTFオブジェクトを使用
                                }
                                // 方法3: 標準GLTFとして処理
                                else {
                                    console.log('No VRM support available, treating as standard GLTF');
                                    vrm = {
                                        scene: gltf.scene,
                                        humanoid: null,
                                        expressionManager: null,
                                        lookAt: null
                                    };
                                }

                                // VRM作成を試行（タイムアウト付き）
                                console.log('Starting VRM creation...');
                                
                                // 直接GLTF表示に切り替えるオプション（デバッグ用）
                                const useDirectGLTF = false; // VRM作成を有効にする
                                
                                if (useDirectGLTF) {
                                    console.log('Using direct GLTF display (VRM creation skipped)');
                                    // 直接GLTF表示の処理
                                    try {
                                        // 既存のメッシュをクリア
                                        scene.children.forEach(child => {
                                            if (child.type === 'Mesh' && child.name !== 'ground') {
                                                scene.remove(child);
                                            }
                                        });

                                        const model = gltf.scene;
                                        console.log('Using direct GLTF model:', model);
                                        
                                        // モデルの向きとスケールを調整
                                        model.scale.set(1, 1, 1);
                                        model.position.set(0, 0, 0);
                                        model.rotation.set(0, Math.PI, 0); // Y軸180度回転で正面を向く
                                        
                                        // モデルのサイズを調整（3倍に拡大）
                                        const box = new THREE.Box3().setFromObject(model);
                                        const size = box.getSize(new THREE.Vector3());
                                        const maxDim = Math.max(size.x, size.y, size.z);
                                        const scale = (2 * 3) / maxDim; // 3倍に拡大
                                        model.scale.setScalar(scale);
                                        
                                        // 地面に合わせて位置調整
                                        model.position.y = 0;
                                        
                                        scene.add(model);
                                        
                                        // カメラを調整
                                        const center = box.getCenter(new THREE.Vector3());
                                        const distance = maxDim * 2;
                                        
                                        camera.position.set(center.x, center.y + 1, center.z + distance);
                                        camera.lookAt(center);
                                        camera.updateMatrixWorld();

                                        // アニメーションの設定
                                        if (gltf.animations && gltf.animations.length > 0) {
                                            mixer = new THREE.AnimationMixer(model);
                                            const action = mixer.clipAction(gltf.animations[0]);
                                            action.play();
                                            console.log('Direct GLTF animation started');
                                        }

                                        // タッチ操作を有効にする
                                        if (window.setCurrentModel) {
                                            window.setCurrentModel(model);
                                        }

                                        // 直接GLTFの場合でもVRMオブジェクトを模擬的に作成
                                        window.currentVRM = {
                                            scene: model,
                                            humanoid: {
                                                getBoneNode: function(boneName) {
                                                    // 簡単なボーン検索
                                                    return model.getObjectByName(boneName) || 
                                                           model.getObjectByName(boneName + 'Bone') ||
                                                           model.getObjectByName(boneName + '_bone');
                                                }
                                            },
                                            expressionManager: {
                                                resetExpression: function() {
                                                    console.log('Expression reset (GLTF mode)');
                                                },
                                                setValue: function(expression, value) {
                                                    console.log('Expression set:', expression, value, '(GLTF mode)');
                                                }
                                            }
                                        };

                                        // コントロールパネルを表示
                                        document.getElementById('controls').style.display = 'block';

                                        info.textContent = 'Direct GLTF model loaded - Touch to rotate, pinch to zoom';
                                        vrmDataReceived = true;
                                        
                                    } catch (directError) {
                                        console.error('Direct GLTF failed:', directError);
                                        document.getElementById('error').textContent = 'Direct GLTF failed';
                                        document.getElementById('error').style.display = 'block';
                                        info.textContent = 'Failed to load model - showing default cube';
                                        createDefaultCube();
                                    }
                                    return;
                                }
                                
                                // VRM作成にタイムアウトを設定
                                const vrmTimeout = setTimeout(() => {
                                    console.error('VRM creation timeout after 10 seconds');
                                    console.log('Falling back to simple GLTF display...');
                                    
                                    // フォールバック: シンプルなGLTF表示
                                    try {
                                        // 既存のメッシュをクリア
                                        scene.children.forEach(child => {
                                            if (child.type === 'Mesh' && child.name !== 'ground') {
                                                scene.remove(child);
                                            }
                                        });

                                        const model = gltf.scene;
                                        console.log('Using simple GLTF model:', model);
                                        
                                        // モデルの向きとスケールを調整
                                        model.scale.set(1, 1, 1);
                                        model.position.set(0, 0, 0);
                                        model.rotation.set(0, Math.PI, 0); // Y軸180度回転で正面を向く
                                        
                                        // モデルのサイズを調整（3倍に拡大）
                                        const box = new THREE.Box3().setFromObject(model);
                                        const size = box.getSize(new THREE.Vector3());
                                        const maxDim = Math.max(size.x, size.y, size.z);
                                        const scale = (2 * 3) / maxDim; // 3倍に拡大
                                        model.scale.setScalar(scale);
                                        
                                        // 地面に合わせて位置調整
                                        model.position.y = 0;
                                        
                                        scene.add(model);
                                        
                                        // カメラを調整
                                        const center = box.getCenter(new THREE.Vector3());
                                        const distance = maxDim * 2;
                                        
                                        camera.position.set(center.x, center.y + 1, center.z + distance);
                                        camera.lookAt(center);
                                        camera.updateMatrixWorld();

                                        // アニメーションの設定
                                        if (gltf.animations && gltf.animations.length > 0) {
                                            mixer = new THREE.AnimationMixer(model);
                                            const action = mixer.clipAction(gltf.animations[0]);
                                            action.play();
                                            console.log('GLTF animation started');
                                        }

                                        info.textContent = 'GLTF model loaded (VRM creation failed) - Use keys 1-7 to adjust rotation.';
                                        vrmDataReceived = true;
                                        
                                        document.getElementById('error').textContent = 'VRM Creation Timeout - Using GLTF fallback';
                                        document.getElementById('error').style.display = 'block';
                                        
                                    } catch (fallbackError) {
                                        console.error('Fallback also failed:', fallbackError);
                                        document.getElementById('error').textContent = 'All loading methods failed';
                                        document.getElementById('error').style.display = 'block';
                                        info.textContent = 'Failed to load model - showing default cube';
                                        createDefaultCube();
                                    }
                                }, 15000); // 15秒に延長
                                
                                // VRM処理
                                console.log('Processing VRM...');
                                
                                // 既存のVRMをクリア
                                if (window.currentVRM) {
                                    scene.remove(window.currentVRM.scene);
                                    if (window.currentVRM.dispose) {
                                        window.currentVRM.dispose();
                                    }
                                }
                                
                                // VRMオブジェクトを設定
                                window.currentVRM = vrm;
                                scene.add(vrm.scene);
                                
                                // VRMの向きを調整
                                vrm.scene.rotation.y = Math.PI; // 正面を向く
                                
                                // 視線制御の設定
                                if (vrm.lookAt) {
                                    vrm.lookAt.target = lookAtTarget;
                                }
                                
                                const model = vrm.scene;
                                    clearTimeout(vrmTimeout);
                                    console.log('VRM created successfully');
                                    console.log('VRM object:', vrm);
                                    console.log('VRM scene:', vrm.scene);

                                    // 既存のメッシュをクリア
                                    scene.children.forEach(child => {
                                        if (child.type === 'Mesh' && child.name !== 'ground') {
                                            scene.remove(child);
                                        }
                                    });

                                    const model = vrm.scene;
                                    console.log('VRM model:', model);
                                    
                                    // VRMの向きとスケールを調整
                                    model.scale.set(1, 1, 1);
                                    model.position.set(0, 0, 0);
                                    
                                    // VRMの向きを修正（Y軸を上に、Z軸を前に）
                                    model.rotation.set(0, Math.PI, 0); // Y軸180度回転で正面を向く
                                    
                                    // VRMの向きを動的に調整（キーボード入力で制御）
                                    window.adjustVRMRotation = function(x, y, z) {
                                        if (model) {
                                            model.rotation.set(x, y, z);
                                            console.log('VRM rotation adjusted to:', x, y, z);
                                        }
                                    };
                                    
                                    // VRMのサイズを調整（3倍に拡大）
                                    const box = new THREE.Box3().setFromObject(model);
                                    const size = box.getSize(new THREE.Vector3());
                                    const maxDim = Math.max(size.x, size.y, size.z);
                                    const scale = (2 * 3) / maxDim; // 3倍に拡大
                                    model.scale.setScalar(scale);
                                    
                                    // 地面に合わせて位置調整
                                    model.position.y = 0;
                                    
                                    scene.add(model);
                                    console.log('VRM model added to scene');
                                    
                                    // VRMに合わせてカメラを調整
                                    const center = box.getCenter(new THREE.Vector3());
                                    const distance = maxDim * 2; // VRMの2倍の距離
                                    
                                    camera.position.set(center.x, center.y + 1, center.z + distance);
                                    camera.lookAt(center);
                                    camera.updateMatrixWorld();

                                    // VRMアニメーションの設定
                                    if (vrm.animationManager) {
                                        console.log('VRM animation manager found');
                                        mixer = vrm.animationManager;
                                        // デフォルトアニメーションを再生
                                        const defaultAnimation = vrm.animationManager.defaultAnimation;
                                        if (defaultAnimation) {
                                            defaultAnimation.play();
                                            console.log('Default animation started');
                                        }
                                    } else {
                                        console.log('No VRM animation manager found');
                                    }

                                    // タッチ操作を有効にする
                                    if (window.setCurrentModel) {
                                        window.setCurrentModel(model);
                                    }

                                    // コントロールパネルを表示
                                    document.getElementById('controls').style.display = 'block';

                                    info.textContent = 'VRM loaded successfully! Touch to rotate, pinch to zoom';
                                    vrmDataReceived = true;

                                    // VRMの更新をアニメーションループに追加
                                    window.currentVRM = vrm;
                                    console.log('VRM setup completed successfully');

                                }).catch((vrmError) => {
                                    clearTimeout(vrmTimeout);
                                    console.error('VRM creation error:', vrmError);
                                    console.error('VRM error details:', vrmError.stack);
                                    console.error('VRM error name:', vrmError.name);
                                    console.error('VRM error message:', vrmError.message);
                                    
                                    // VRM作成に失敗した場合の詳細なフォールバック
                                    console.log('Falling back to GLTF display due to VRM creation failure...');
                                    
                                    try {
                                        // 既存のメッシュをクリア
                                        scene.children.forEach(child => {
                                            if (child.type === 'Mesh' && child.name !== 'ground') {
                                                scene.remove(child);
                                            }
                                        });

                                        const model = gltf.scene;
                                        console.log('Using GLTF fallback model:', model);
                                        
                                        // モデルの向きとスケールを調整
                                        model.scale.set(1, 1, 1);
                                        model.position.set(0, 0, 0);
                                        model.rotation.set(0, Math.PI, 0); // Y軸180度回転で正面を向く
                                        
                                        // モデルのサイズを調整（3倍に拡大）
                                        const box = new THREE.Box3().setFromObject(model);
                                        const size = box.getSize(new THREE.Vector3());
                                        const maxDim = Math.max(size.x, size.y, size.z);
                                        const scale = (2 * 3) / maxDim; // 3倍に拡大
                                        model.scale.setScalar(scale);
                                        
                                        // 地面に合わせて位置調整
                                        model.position.y = 0;
                                        
                                        scene.add(model);
                                        
                                        // カメラを調整
                                        const center = box.getCenter(new THREE.Vector3());
                                        const distance = maxDim * 2;
                                        
                                        camera.position.set(center.x, center.y + 1, center.z + distance);
                                        camera.lookAt(center);
                                        camera.updateMatrixWorld();

                                        // アニメーションの設定
                                        if (gltf.animations && gltf.animations.length > 0) {
                                            mixer = new THREE.AnimationMixer(model);
                                            const action = mixer.clipAction(gltf.animations[0]);
                                            action.play();
                                            console.log('GLTF fallback animation started');
                                        }

                                        // タッチ操作を有効にする
                                        if (window.setCurrentModel) {
                                            window.setCurrentModel(model);
                                        }

                                        // 直接GLTFの場合でもVRMオブジェクトを模擬的に作成
                                        window.currentVRM = {
                                            scene: model,
                                            humanoid: {
                                                getBoneNode: function(boneName) {
                                                    // 簡単なボーン検索
                                                    return model.getObjectByName(boneName) || 
                                                           model.getObjectByName(boneName + 'Bone') ||
                                                           model.getObjectByName(boneName + '_bone');
                                                }
                                            },
                                            expressionManager: {
                                                resetExpression: function() {
                                                    console.log('Expression reset (GLTF fallback mode)');
                                                },
                                                setValue: function(expression, value) {
                                                    console.log('Expression set:', expression, value, '(GLTF fallback mode)');
                                                }
                                            }
                                        };

                                        // コントロールパネルを表示
                                        document.getElementById('controls').style.display = 'block';

                                        info.textContent = 'GLTF model loaded (VRM creation failed) - Touch to rotate, pinch to zoom';
                                        vrmDataReceived = true;
                                        
                                        document.getElementById('error').textContent = 'VRM Creation Failed - Using GLTF fallback: ' + vrmError.message;
                                        document.getElementById('error').style.display = 'block';
                                        
                                    } catch (fallbackError) {
                                        console.error('GLTF fallback also failed:', fallbackError);
                                        document.getElementById('error').textContent = 'All loading methods failed: ' + fallbackError.message;
                                        document.getElementById('error').style.display = 'block';
                                        info.textContent = 'Failed to load model - showing default cube';
                                        createDefaultCube();
                                    }
                                });

                                // Blob URLをクリーンアップ
                                URL.revokeObjectURL(url);

                            }, function(progress) {
                                const percent = Math.round((progress.loaded / progress.total) * 100);
                                info.textContent = 'Loading VRM: ' + percent + '%';
                            }, function(error) {
                                console.error('VRM loading error from data:', error);
                                document.getElementById('error').textContent = 'VRM Loading Error: ' + error.message;
                                document.getElementById('error').style.display = 'block';
                                info.textContent = 'Failed to load VRM - showing default cube';
                                createDefaultCube();

                                // Blob URLをクリーンアップ
                                URL.revokeObjectURL(url);
                            });

                        } catch (err) {
                            console.error('Error processing VRM data:', err);
                            document.getElementById('error').textContent = 'VRM Processing Error: ' + err.message;
                            document.getElementById('error').style.display = 'block';
                            info.textContent = 'Failed to process VRM - showing default cube';
                            createDefaultCube();
                        }
                    }

                        function createDefaultCube() {
                console.log('Creating simple display...');
                const info = document.getElementById('info');
                if (info) {
                    info.textContent = 'Simple display ready - VRM loading not available';
                }
            }

            function animate() {
                // シンプルなアニメーション（何もしない）
                requestAnimationFrame(animate);
            }

            // VRMデータを受信する関数
            window.loadVRMData = function(base64Data) {
                console.log('VRM data received, size:', base64Data ? base64Data.length : 0);
                if (!vrmDataReceived) { // 既にVRMがロードされていない場合のみ処理
                    loadVRMFromData(base64Data);
                } else {
                    console.log('VRM already loaded, ignoring new data.');
                }
            };

            // 手の動きを制御する関数
            window.moveHand = function(hand, direction) {
                if (!window.currentVRM) {
                    console.log('No VRM loaded');
                    return;
                }

                const vrm = window.currentVRM;
                const humanoid = vrm.humanoid;
                
                if (!humanoid) {
                    console.log('No humanoid found in VRM');
                    return;
                }

                const boneName = hand === 'left' ? 'leftArm' : 'rightArm';
                const bone = humanoid.getBoneNode(boneName);
                
                if (!bone) {
                    console.log('Bone not found:', boneName);
                    return;
                }

                const rotationSpeed = 0.2;
                let rotationX = 0;
                let rotationY = 0;
                let rotationZ = 0;

                switch (direction) {
                    case 'up':
                        rotationX = -rotationSpeed;
                        break;
                    case 'down':
                        rotationX = rotationSpeed;
                        break;
                    case 'forward':
                        rotationZ = rotationSpeed;
                        break;
                    case 'back':
                        rotationZ = -rotationSpeed;
                        break;
                }

                // 現在の回転に加算
                bone.rotation.x += rotationX;
                bone.rotation.y += rotationY;
                bone.rotation.z += rotationZ;

                console.log('Moved', hand, 'hand', direction, 'to rotation:', bone.rotation);
            };

            // 手をリセットする関数
            window.resetHands = function() {
                if (!window.currentVRM) {
                    console.log('No VRM loaded');
                    return;
                }

                const vrm = window.currentVRM;
                const humanoid = vrm.humanoid;
                
                if (!humanoid) {
                    console.log('No humanoid found in VRM');
                    return;
                }

                // 左右の腕をリセット
                const leftArm = humanoid.getBoneNode('leftArm');
                const rightArm = humanoid.getBoneNode('rightArm');
                
                if (leftArm) {
                    leftArm.rotation.set(0, 0, 0);
                }
                if (rightArm) {
                    rightArm.rotation.set(0, 0, 0);
                }

                console.log('Hands reset to default position');
            };

            // 表情を変更する関数
            window.changeExpression = function(expression) {
                if (!window.currentVRM) {
                    console.log('No VRM loaded');
                    return;
                }

                const vrm = window.currentVRM;
                const expressionManager = vrm.expressionManager;
                
                if (!expressionManager) {
                    console.log('No expression manager found');
                    return;
                }

                // すべての表情をリセット
                expressionManager.resetExpression();
                
                // 指定された表情を設定
                switch (expression) {
                    case 'happy':
                        expressionManager.setValue('happy', 1.0);
                        break;
                    case 'sad':
                        expressionManager.setValue('sad', 1.0);
                        break;
                    case 'angry':
                        expressionManager.setValue('angry', 1.0);
                        break;
                    case 'surprised':
                        expressionManager.setValue('surprised', 1.0);
                        break;
                }

                console.log('Expression changed to:', expression);
            };

            // ポーズを変更する関数
            window.changePose = function(pose) {
                if (!window.currentVRM) {
                    console.log('No VRM loaded');
                    return;
                }

                const vrm = window.currentVRM;
                const humanoid = vrm.humanoid;
                
                if (!humanoid) {
                    console.log('No humanoid found in VRM');
                    return;
                }

                // ポーズをリセット
                resetHands();

                switch (pose) {
                    case 'wave':
                        // 右手を上げて振る
                        const rightArm = humanoid.getBoneNode('rightArm');
                        if (rightArm) {
                            rightArm.rotation.x = -Math.PI / 2;
                            rightArm.rotation.z = Math.PI / 4;
                        }
                        break;
                    case 'dance':
                        // 両手を上げる
                        const leftArm = humanoid.getBoneNode('leftArm');
                        if (leftArm) {
                            leftArm.rotation.x = -Math.PI / 2;
                        }
                        if (rightArm) {
                            rightArm.rotation.x = -Math.PI / 2;
                        }
                        break;
                    case 'idle':
                        // デフォルトポーズ（既にリセット済み）
                        break;
                }

                console.log('Pose changed to:', pose);
            };

            // Three.jsライブラリを読み込み（シンプルな方式）
            function loadThreeJS() {
                return new Promise((resolve, reject) => {
                    console.log('Starting Three.js library loading...');

                    // タイムアウト設定（10秒）
                    const timeout = setTimeout(() => {
                        reject(new Error('Library loading timeout after 10 seconds'));
                    }, 10000);

                    // シンプルなスクリプト読み込み
                    function loadScript(src, name) {
                        return new Promise((resolveScript, rejectScript) => {
                            const script = document.createElement('script');
                            script.src = src;
                            script.onload = () => {
                                console.log(name + ' loaded successfully');
                                resolveScript();
                            };
                            script.onerror = () => {
                                console.error('Failed to load ' + name);
                                rejectScript(new Error('Failed to load ' + name));
                            };
                            document.head.appendChild(script);
                        });
                    }

                    // より確実なCDNを使用
                    loadScript('https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js', 'Three.js')
                        .then(() => {
                            console.log('Three.js loaded, checking availability...');
                            if (typeof THREE === 'undefined') {
                                throw new Error('THREE object not available after loading');
                            }
                            return loadScript('https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/loaders/GLTFLoader.js', 'GLTFLoader');
                        })
                        .then(() => {
                            console.log('GLTFLoader loaded, checking availability...');
                            if (typeof THREE.GLTFLoader === 'undefined') {
                                throw new Error('GLTFLoader not available after loading');
                            }
                            return loadScript('https://unpkg.com/@pixiv/three-vrm@2.0.0/lib/three-vrm.min.js', 'three-vrm');
                        })
                        .then(() => {
                            console.log('three-vrm loaded, checking availability...');
                            if (typeof THREE.VRM === 'undefined') {
                                console.warn('THREE.VRM not available, but continuing...');
                            }
                            
                            clearTimeout(timeout);
                            console.log('All libraries loaded successfully');
                            resolve();
                        })
                        .catch((error) => {
                            clearTimeout(timeout);
                            console.error('Library loading failed:', error);
                            reject(error);
                        });
                });
            }

                        // 初期化を開始
                                  console.log('Starting VRM Viewer initialization...');
                      console.log('Window location:', window.location.href);
                      console.log('Document readyState:', document.readyState);
                      
                      // DOMContentLoadedイベントで初期化を実行
                      if (document.readyState === 'loading') {
                          document.addEventListener('DOMContentLoaded', function() {
                              console.log('DOMContentLoaded fired, executing initialization...');
                              initVRMViewer();
                          });
                      } else {
                          console.log('Document already loaded, executing initialization immediately...');
                          initVRMViewer();
                      }
            
            // タイムアウト処理（3秒後に強制初期化）
            setTimeout(() => {
                const loadingElement = document.getElementById('loading');
                if (loadingElement && loadingElement.style.display !== 'none') {
                    console.log('Forcing initialization after timeout...');
                    try {
                        initVRMViewer();
                    } catch (timeoutError) {
                        console.error('Timeout initialization failed:', timeoutError);
                        createSimpleFallback();
                    }
                }
            }, 3000);
            
            // フォールバック用のシンプルな立方体表示
            function createSimpleFallback() {
                try {
                    const canvas = document.getElementById('renderCanvas');
                    const loading = document.getElementById('loading');
                    const info = document.getElementById('info');
                    const error = document.getElementById('error');
                    
                    if (loading) loading.style.display = 'none';
                    if (info) info.textContent = 'Using fallback renderer';
                    
                    // シンプルなWebGLで立方体を表示
                    const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
                    if (!gl) {
                        throw new Error('WebGL not supported');
                    }
                    
                    canvas.width = window.innerWidth;
                    canvas.height = window.innerHeight;
                    gl.viewport(0, 0, canvas.width, canvas.height);
                    
                    // 背景色を設定
                    gl.clearColor(0.2, 0.3, 0.5, 1.0);
                    gl.clear(gl.COLOR_BUFFER_BIT);
                    
                    if (info) info.textContent = 'Fallback renderer active - VRM loading failed';
                    
                } catch (fallbackError) {
                    console.error('Fallback also failed:', fallbackError);
                    const errorElement = document.getElementById('error');
                    if (errorElement) {
                        errorElement.textContent = 'All rendering methods failed: ' + fallbackError.message;
                        errorElement.style.display = 'block';
                    }
                }
            }
        </script>
    </body>
    </html>
  `;

  const handleLoadEnd = () => {
    console.log("VRMViewer: WebView loaded successfully");
    setWebViewLoaded(true);
    
    // 即座にローディングを終了（WebViewが読み込まれたら）
    setIsLoading(false);
    
    // VRMデータが準備できていれば送信
    if (vrmData && webViewRef) {
      console.log("Sending VRM data to WebView...");
      // JavaScript関数を直接呼び出し
      webViewRef.injectJavaScript(`
        if (window.loadVRMData) {
          window.loadVRMData('${vrmData}');
        }
        true;
      `);
    } else {
      console.log("No VRM data available, WebView will show default cube");
    }
  };

  const handleError = (syntheticEvent: any) => {
    const { nativeEvent } = syntheticEvent;
    console.error("VRMViewer: WebView error:", nativeEvent);
    setError(`WebView error: ${nativeEvent.description}`);
    setIsLoading(false);
  };

  const handleMessage = (event: any) => {
    const data = JSON.parse(event.nativeEvent.data);
    console.log("Message from WebView:", data);
    
    if (data.type === 'ready' && vrmData && webViewRef) {
      console.log("WebView ready, sending VRM data...");
      // JavaScript関数を直接呼び出し
      webViewRef.injectJavaScript(`
        if (window.loadVRMData) {
          window.loadVRMData('${vrmData}');
        }
        true;
      `);
    }
  };

  const handleVRMFilePick = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: "application/octet-stream",
        copyToCacheDirectory: true,
      });

      if (result.canceled) {
        return;
      }

      const file = result.assets[0];
      console.log("Selected file:", file);

      // ファイルをBase64で読み込み
      try {
        console.log("Reading file from URI:", file.uri);
        const base64Data = await FileSystem.readAsStringAsync(file.uri, {
          encoding: FileSystem.EncodingType.Base64
        });
        
        console.log("File loaded successfully, size:", base64Data.length);
        
        if (webViewRef) {
          console.log("Sending VRM data to WebView...");
          // JavaScript関数を直接呼び出し
          webViewRef.injectJavaScript(`
            if (window.loadVRMData) {
              window.loadVRMData('${base64Data}');
            } else {
              console.error('loadVRMData function not available');
            }
            true;
          `);
        } else {
          console.error("WebView reference not available");
        }
      } catch (readError) {
        console.error("Error reading file:", readError);
        Alert.alert("Error", "Failed to read VRM file: " + (readError instanceof Error ? readError.message : String(readError)));
      }
    } catch (error) {
      console.error("Error picking VRM file:", error);
      Alert.alert("Error", "Failed to pick VRM file");
    }
  };

  if (error) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: "#222" }}>
        <Text style={{ color: "#ff6b6b", textAlign: "center", padding: 20 }}>Error: {error}</Text>
      </View>
    );
  }

  return (
    <View style={{ flex: 1 }}>
      {isLoading && (
        <View style={{ 
          position: 'absolute', 
          top: 0, 
          left: 0, 
          right: 0, 
          bottom: 0, 
          justifyContent: "center", 
          alignItems: "center", 
          backgroundColor: "#222",
          zIndex: 1
        }}>
          <ActivityIndicator size="large" color="#fff" />
          <Text style={{ color: "#fff", marginTop: 10 }}>
            {vrmData ? "Loading VRM Viewer..." : "Loading VRM file..."}
          </Text>
          <Text style={{ color: "#fff", marginTop: 5, fontSize: 12 }}>
            {webViewLoaded ? "WebView loaded, initializing..." : "Loading WebView..."}
          </Text>
        </View>
      )}
      
      <TouchableOpacity
        style={{
          position: 'absolute',
          top: 50,
          right: 20,
          backgroundColor: '#007AFF',
          padding: 10,
          borderRadius: 5,
          zIndex: 2
        }}
        onPress={handleVRMFilePick}
      >
        <Text style={{ color: '#fff', fontSize: 14 }}>Load VRM</Text>
      </TouchableOpacity>
      
      <WebView
        ref={setWebViewRef}
        source={{ html: vrmViewerHTML }}
        style={{ flex: 1 }}
        onLoadEnd={handleLoadEnd}
        onError={handleError}
        onMessage={handleMessage}
        onLoadStart={() => console.log('WebView: Load started')}
        onLoadProgress={(event) => console.log('WebView: Load progress:', event.nativeEvent.progress)}
        onShouldStartLoadWithRequest={(request) => {
          console.log('WebView loading request:', request);
          return true;
        }}
        onNavigationStateChange={(navState) => {
          console.log('WebView navigation state:', navState);
        }}
        onContentProcessDidTerminate={() => console.log('WebView: Content process terminated')}
        onRenderProcessGone={() => console.log('WebView: Render process gone')}

        javaScriptEnabled={true}
        domStorageEnabled={true}
        startInLoadingState={false}
        allowsInlineMediaPlayback={true}
        mediaPlaybackRequiresUserAction={false}
        originWhitelist={['*']}
        allowFileAccess={true}
        allowUniversalAccessFromFileURLs={true}
        allowFileAccessFromFileURLs={true}
        cacheEnabled={false}
        incognito={true}
      />
    </View>
  );
} 
