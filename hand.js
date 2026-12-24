// 인식 결과(손동작 이름 + 손가락 관절 21개)를 가위, 바위, 보로 바꾼다.
const NAMES = { Closed_Fist: "rock", Victory: "scissors", Open_Palm: "paper" };

const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);

// 엄지와 검지만 편 한국식 가위. 기본 손동작 목록에 없어서 관절 위치로 알아본다.
export function isKoreanScissors(p) {
  const palm = dist(p[0], p[9]);
  const open = (tip, joint) => dist(p[tip], p[0]) > dist(p[joint], p[0]) * 1.12;
  const thumb = dist(p[4], p[5]) > palm * 0.55 && dist(p[4], p[17]) > dist(p[2], p[17]) * 1.05;
  return thumb && open(8, 6) && !open(12, 10) && !open(16, 14) && !open(20, 18);
}

// result: GestureRecognizer 결과. 손이 없으면 null, 모르는 모양이면 "other"
export function readHand(result) {
  const joints = result.worldLandmarks?.[0];
  if (!joints) return null;
  const top = result.gestures?.[0]?.[0];
  if (top && NAMES[top.categoryName] && top.score >= 0.5) return NAMES[top.categoryName];
  if (isKoreanScissors(joints)) return "scissors";
  return "other";
}

// 내가 이기면 1, 비기면 0, 지면 -1
export function judge(me, tori) {
  if (me === tori) return 0;
  return { rock: "scissors", scissors: "paper", paper: "rock" }[me] === tori ? 1 : -1;
}
