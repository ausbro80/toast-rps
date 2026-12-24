# 식빵이 토리와 가위바위보

카메라에 손을 보여 주면 식빵 캐릭터 토리와 가위바위보를 하는 웹 게임이에요.

- 해 보기: https://ausbro80.github.io/toast-rps/
- `tori.js`: 도형으로 만든 캐릭터와 손
- `hand.js`: 손 인식 결과를 가위, 바위, 보로 바꾸는 규칙

[MediaPipe](https://github.com/google-ai-edge/mediapipe) tasks-vision 1.5.0과 [Three.js](https://threejs.org) 0.160.0을 써요.
카메라 영상은 기기 안에서만 처리해요. MediaPipe는 성능과 사용 통계를 구글에 보낼 수 있어요.
