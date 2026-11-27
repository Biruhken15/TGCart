import pathlib
content = '''"use client";
import { useEffect, useState } from "react";
export default function StoreDashboardPage() {
  return <div>hi</div>;
}
'''
pathlib.Path("app/store/dashboard/page.tsx").write_text(content)
print("ok")
'''
path = r"f:\TalentsNet-Technologies_Projects\SmartStore\frontend\write_page.py"
with open(path, "w") as f:
    f.write(content)
print("written")
