import sys, json, cv2, mediapipe as mp
from mediapipe.tasks import python as mpp
from mediapipe.tasks.python import vision
opt = vision.PoseLandmarkerOptions(base_options=mpp.BaseOptions(model_asset_path=sys.argv[2]), running_mode=vision.RunningMode.VIDEO, num_poses=1)
det = vision.PoseLandmarker.create_from_options(opt)
cap = cv2.VideoCapture(sys.argv[1]); fps = cap.get(cv2.CAP_PROP_FPS); out = []; i = 0
while True:
    ok, fr = cap.read()
    if not ok: break
    r = det.detect_for_video(mp.Image(image_format=mp.ImageFormat.SRGB, data=cv2.cvtColor(fr, cv2.COLOR_BGR2RGB)), int(i * 1000 / fps))
    out.append([[round(p.x, 4), round(p.y, 4), round(p.z, 4), round(p.visibility, 2)] for p in r.pose_world_landmarks[0]] if r.pose_world_landmarks else None)
    out_img = [[round(p.x, 4), round(p.y, 4)] for p in r.pose_landmarks[0]] if r.pose_landmarks else None
    out[-1] = {"w": out[-1], "i": out_img}; i += 1
json.dump({"fps": fps, "frames": out}, open(sys.argv[3], "w"))
print(len(out), "images", sum(1 for f in out if f["w"]))
