import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { MajorId } from "@/lib/match";

/**
 * 「我的画像」
 * ------------------------------------------------------------------
 * 只在浏览器本地保存，不上传任何服务器。
 * 故意做得很轻：3 个问题，且随时可以跳过 ——
 * 一个求职工具如果一上来要你填 20 项资料，人会直接关掉。
 */
interface ProfileState {
  major: MajorId | "";
  cities: string[];
  setMajor: (major: MajorId | "") => void;
  toggleCity: (city: string) => void;
  reset: () => void;
}

/** 常见意向城市（不做全量，够用就行） */
export const CITY_OPTIONS = [
  "北京",
  "上海",
  "深圳",
  "广州",
  "成都",
  "武汉",
  "南京",
  "杭州",
  "西安",
  "青岛",
  "天津",
  "苏州",
];

export const useProfileStore = create<ProfileState>()(
  persist(
    (set, get) => ({
      major: "",
      cities: [],
      setMajor: (major) => set({ major }),
      toggleCity: (city) => {
        const { cities } = get();
        set({
          cities: cities.includes(city)
            ? cities.filter((item) => item !== city)
            : [...cities, city],
        });
      },
      reset: () => set({ major: "", cities: [] }),
    }),
    {
      name: "offer-radar.profile.v1",
      partialize: (state) => ({ major: state.major, cities: state.cities }),
    },
  ),
);
