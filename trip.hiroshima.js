/* Pure data layer. No imports, no functions, no DOM access.
   The application (app.js) reads `window.TRIP` and is trip-agnostic —
   to render a different city, swap this file and update <script src> in index.html. */

window.TRIP = {
  meta: {
    title: "히로시마 4일",
    subtitle: "5/14 (목) – 5/17 (일), 2026",
    centerHint: [34.36, 132.50],
    zoomHint: 10,
    attribution:
      '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>',
    // Tile provider: "carto-nolabels" (default, label-free + we overlay Korean labels)
    // To upgrade to comprehensive Korean labels, swap to:
    //   tileProvider: { type: "maptiler", key: "<free key>", style: "streets-v2", language: "ko" }
    tileProvider: { type: "carto-nolabels" },
  },

  // Korean landmark labels overlaid on the basemap. Tier controls zoom visibility:
  //   "major" → always visible
  //   "minor" → zoom ≥ 12
  //   "micro" → zoom ≥ 14
  landmarks: [
    // Regions / cities
    { name: "히로시마", coords: [34.392, 132.46], tier: "major" },
    { name: "미야지마", coords: [34.296, 132.319], tier: "major" },
    { name: "하츠카이치", coords: [34.348, 132.331], tier: "major" },
    { name: "후추", coords: [34.392, 132.495], tier: "major" },
    { name: "오노미치", coords: [34.411, 133.197], tier: "major" },
    { name: "세토내해", coords: [34.20, 132.55], tier: "major" },
    { name: "히로시마만", coords: [34.32, 132.40], tier: "major" },

    // Major transit / districts (zoom 12+)
    { name: "히로시마역", coords: [34.398, 132.475], tier: "minor" },
    { name: "히로시마 공항", coords: [34.4361, 132.9194], tier: "minor" },
    { name: "버스센터", coords: [34.3946, 132.4569], tier: "minor" },
    { name: "혼도리 상점가", coords: [34.393, 132.459], tier: "minor" },
    { name: "평화기념공원", coords: [34.3925, 132.4525], tier: "minor" },
    { name: "히로시마성", coords: [34.4026, 132.4593], tier: "minor" },
    { name: "미야지마구치역", coords: [34.308, 132.305], tier: "minor" },
    { name: "미센산", coords: [34.279, 132.321], tier: "minor" },
    { name: "오타강", coords: [34.420, 132.460], tier: "minor" },

    // Detailed POIs (zoom 14+)
    { name: "원폭돔", coords: [34.3955, 132.4536], tier: "micro" },
    { name: "슛케이엔", coords: [34.397, 132.466], tier: "micro" },
    { name: "이쓰쿠시마 신사", coords: [34.296, 132.3199], tier: "micro" },
    { name: "다이쇼인", coords: [34.2917, 132.3203], tier: "micro" },
    { name: "오모테산도", coords: [34.298, 132.321], tier: "micro" },
    { name: "모토야스강", coords: [34.392, 132.453], tier: "micro" },
  ],


  transit: {
    "✈ 인천 → 히로시마": "5/14  MD 출발 / 1P40 도착 (7C1615)",
    "✈ 히로시마 → 인천": "5/17  10A30 출발 / MD10 도착 (7C1612)",
    "🚌 공항 리무진": "편도 ¥1,500 (히로시마역 약 20분 / 버스센터 약 6분)",
    "🚊 시내 환승": "히로시마역·버스센터 → 도보 6분 또는 노면전차 ¥240",
    "🎫 산요 3일권": "¥3,000 (시내버스·노면전차·고속버스·미야지마 페리. 공항버스 제외, 여권 필요)",
    "📱 모비리 앱": "QR 패스 구매 추천 (실물 패스 대신)",
    "⛩ 미야지마 입도세": "¥100",
  },

  notes: [
    {
      day: 3,
      title: "이쓰쿠시마 간조 시각 (토리이까지 도보 가능)",
      body: "5/15  간조 8A · 2P\n5/16  간조 9A · 3P\n→ 아침 일찍 신사 → 로프웨이 → 거리 구경 → 2P쯤 물 빠지면 토리이까지 걸어가기",
    },
    {
      title: "먹거리 메모",
      body: "오코노미야키 (나가타야 / 오코노미무라) · 굴 (미야지마+시내) · 아나고 덮밥 · 히로시마 레몬 사와 · 단풍모양 케이크 · 하치스케 야키니쿠 (예약 필요)",
    },
    {
      title: "추가 후보",
      body: "사쿠라오 증류소 / 오노미치 (자전거 섬, 주말만) / 이온몰",
    },
  ],

  days: [
    {
      day: 1,
      date: "2026-05-14",
      color: "#e63946",
      title: "도착 & 시내 동쪽",
      stops: [
        {
          name: "히로시마 공항 (HIJ)",
          coords: [34.4361, 132.9194],
          time: "13:40",
          kind: "transit",
          note: "리무진버스로 시내 이동 (¥1,500)",
        },
        {
          name: "히로시마 현립미술관",
          coords: [34.3974, 132.4677],
          kind: "sight",
          note: "슛케이엔 정원 바로 옆",
        },
        {
          name: "슛케이엔 정원",
          coords: [34.3970, 132.4660],
          kind: "sight",
          cost: "¥260",
        },
        {
          name: "히로시마성 (외부만)",
          coords: [34.4026, 132.4593],
          kind: "sight",
          note: "내부 입장 X — 외관 산책",
        },
        {
          name: "히로시마 미술관",
          coords: [34.3974, 132.4570],
          kind: "sight",
          note: "중앙공원 안. 인상파 컬렉션",
        },
      ],
    },

    {
      day: 2,
      date: "2026-05-15",
      color: "#2a9d8f",
      title: "평화기념공원 & 시내 쇼핑",
      stops: [
        {
          name: "원폭돔",
          coords: [34.3955, 132.4536],
          kind: "sight",
          time: "오전",
        },
        {
          name: "오코노미야키 나가타야",
          coords: [34.3946, 132.4537],
          kind: "food",
          note: "히로시마식 — 원폭돔 바로 근처",
        },
        {
          name: "평화기념공원",
          coords: [34.3925, 132.4525],
          kind: "sight",
        },
        {
          name: "평화의 불",
          coords: [34.3933, 132.4528],
          kind: "sight",
        },
        {
          name: "히로시마 평화기념자료관",
          coords: [34.3915, 132.4523],
          kind: "sight",
          note: "+ 강변 산책. 해질녘 분위기 추천",
        },
        {
          name: "소고 히로시마텐 (백화점)",
          coords: [34.3974, 132.4593],
          kind: "shop",
          note: "쇼핑 마무리. 버스센터 바로 옆",
        },
      ],
    },

    {
      day: 3,
      date: "2026-05-16",
      color: "#f4a261",
      title: "미야지마 (당일치기)",
      stops: [
        {
          name: "미야지마구치 (페리 출발)",
          coords: [34.3083, 132.3036],
          kind: "transit",
          note: "JR 페리 또는 마쓰다이 페리. 입도세 ¥100 별도",
        },
        {
          name: "미야지마 페리 선착장",
          coords: [34.2989, 132.3217],
          kind: "ferry",
          note: "약 10분 항해",
        },
        {
          name: "이쓰쿠시마 신사 (바다 위 토리이)",
          coords: [34.2960, 132.3199],
          kind: "sight",
          time: "이른 아침 (9A 간조 노림)",
          note: "간조 시 토리이까지 도보 가능",
        },
        {
          name: "다이쇼인 (사찰)",
          coords: [34.2917, 132.3203],
          kind: "sight",
        },
        {
          name: "미센산 로프웨이 (모미지다니 역)",
          coords: [34.2945, 132.3236],
          kind: "sight",
          note: "왕복 2~3시간. 정상에서 세토내해 전망",
        },
        {
          name: "미야지마 오모테산도 상점가",
          coords: [34.2980, 132.3210],
          kind: "shop",
          note: "단풍모양 케이크 · 미야지마 부르어리 · 사슴 구경",
        },
      ],
    },

    {
      day: 4,
      date: "2026-05-17",
      color: "#6c757d",
      title: "출국",
      stops: [
        {
          name: "이른 조식 — 시내",
          coords: [34.3978, 132.4753],
          kind: "food",
          note: "히로시마역 인근 (호텔 위치에 따라 조정)",
        },
        {
          name: "공항 리무진 — 버스센터",
          coords: [34.3946, 132.4569],
          kind: "transit",
        },
        {
          name: "히로시마 공항 (출국)",
          coords: [34.4361, 132.9194],
          kind: "transit",
          time: "10:30",
        },
      ],
    },
  ],

  layers: {
    food: {
      label: "🍴 먹거리",
      color: "#9b5de5",
      items: [
        { name: "오코노미무라 (오코노미야키 빌딩)", coords: [34.3937, 132.4602], kind: "food",
          note: "20여개 점포가 한 건물에" },
        { name: "하치스케 (야키니쿠) — 예약", coords: [34.3940, 132.4596], kind: "food",
          note: "혼도리 인근. 예약 필수" },
        { name: "야키가키노 하야시 (굴 · 미야지마)", coords: [34.2978, 132.3208], kind: "food",
          note: "구운 굴 명가" },
        { name: "우에노 (아나고메시 원조 · 미야지마구치)", coords: [34.3083, 132.3055], kind: "food",
          note: "아나고 덮밥. 페리 타기 전 추천" },
        { name: "미야지마 부르어리", coords: [34.2974, 132.3214], kind: "food",
          note: "히로시마 레몬 사와 · 크래프트 비어" },
      ],
    },
    shopping: {
      label: "🛍 쇼핑",
      color: "#3a86ff",
      items: [
        { name: "혼도리 상점가 (本通)", coords: [34.3933, 132.4584], kind: "shop",
          note: "히로시마 메인 아케이드" },
        { name: "이온몰 히로시마 후추", coords: [34.3905, 132.4778], kind: "shop",
          note: "대형몰. 시간 남으면" },
        { name: "히로시마역 ekie", coords: [34.3978, 132.4753], kind: "shop",
          note: "역 안 쇼핑/식당" },
      ],
    },
    optional: {
      label: "❓ 미정",
      color: "#adb5bd",
      items: [
        { name: "사쿠라오 증류소", coords: [34.3617, 132.3133], kind: "sight",
          note: "하츠카이치. 위스키/진. 견학 예약 필요할 수 있음" },
        { name: "오노미치 (자전거 섬도시)", coords: [34.4099, 133.1948], kind: "sight",
          note: "주말에만 갈 것 (시마나미 카이도)" },
      ],
    },
  },
};
