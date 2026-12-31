"""Tải ảnh chính thức của PostgREST và Supabase Auth từ Docker Hub, kiểm mã băm từng lớp, giải nén. Không cần Docker.
Dùng: python3 -I supabase/tests/tai-anh.py <thư mục trống>   rồi đặt REST_DIR=<thư mục>/rest AUTH_DIR=<thư mục>/auth. Chỉ cho Linux x86-64."""
import hashlib, io, json, os, sys, tarfile, urllib.request

IMAGES = {"rest": ("postgrest/postgrest", "v16.8"), "auth": ("supabase/gotrue", "v2.201.0")}
TYPES = ",".join("application/vnd." + x for x in ("oci.image.index.v1+json", "docker.distribution.manifest.list.v2+json", "oci.image.manifest.v1+json", "docker.distribution.manifest.v2+json"))


def get(url, headers=None):
    return urllib.request.urlopen(urllib.request.Request(url, headers=headers or {}), timeout=60).read()


for name, (repo, tag) in IMAGES.items():
    out = os.path.join(sys.argv[1], name)
    os.makedirs(out)
    token = json.loads(get(f"https://auth.docker.io/token?service=registry.docker.io&scope=repository:{repo}:pull"))["token"]
    head, base = {"Authorization": "Bearer " + token, "Accept": TYPES}, f"https://registry-1.docker.io/v2/{repo}/"
    m = json.loads(get(base + "manifests/" + tag, head))
    if "manifests" in m:
        m = json.loads(get(base + "manifests/" + next(x["digest"] for x in m["manifests"] if x["platform"]["architecture"] == "amd64" and x["platform"]["os"] == "linux"), head))
    for layer in m["layers"]:
        data = get(base + "blobs/" + layer["digest"], head)
        if "sha256:" + hashlib.sha256(data).hexdigest() != layer["digest"]:
            sys.exit("Sai mã băm: " + repo)
        with tarfile.open(fileobj=io.BytesIO(data)) as t:
            t.extractall(out, members=[x for x in t if x.isfile() or x.isdir() or x.issym() or x.islnk()], filter="tar")
    print(repo, tag, m["config"]["digest"])
