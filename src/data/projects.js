const projectImageModules = import.meta.glob(
  [
    "../../atribe_design_system/**/*.{png,jpg,jpeg,webp,avif,gif,svg}",
    "../../stitch_npire_blockchain_wallet/**/*.{png,jpg,jpeg,webp,avif,gif,svg}",
    "../../stitch_dynamic_app_theme_engine 2/**/*.{png,jpg,jpeg,webp,avif,gif,svg}",
    "../assets/projects/*/*.webp",
    "../assets/projects/*/thumbs/*.webp",
    "../assets/projects/*/fallback/*.jpg",
  ],
  {
    eager: true,
    import: "default",
  },
);

function resolveAssetImage(imagePath) {
  if (!imagePath) return imagePath;

  const bundleKey = imagePath.replace(/^\.\//, "../../");
  const resolvedImage = projectImageModules[bundleKey];

  if (!resolvedImage) {
    throw new Error(`Missing project image asset: ${imagePath}`);
  }

  return resolvedImage;
}

function mobileScreens(project, assets) {
  return assets.map((asset) => {
    const parts = asset.image.split('/');
    const name = parts[parts.length - 2];
    return {
      ...asset,
      image: resolveAssetImage(asset.image),
      // The moving cards show just the top of each long mobile screenshot.
      thumbnail: resolveAssetImage(`../assets/projects/${project}/thumbs/${name}.webp`),
    };
  });
}

function desktopScreens(project, screens) {
  const folder = `../assets/projects/${project}`;
  return screens.map(([name, title]) => ({
    title,
    image: resolveAssetImage(`${folder}/${name}.webp`),
    thumbnail: resolveAssetImage(`${folder}/thumbs/${name}.webp`),
    fallback: resolveAssetImage(`${folder}/fallback/${name}.jpg`),
  }));
}

const atribeAssets = [
  {
    title: "Creator Route",
    note: "Attribution composition and routing.",
    image: "./atribe_design_system/home_screen/screen.png",
  },
  {
    title: "Creator Brands",
    note: "Domain identity and brand connections.",
    image: "./atribe_design_system/creator_dashboard/screen.png",
  },
  {
    title: "Discovery",
    note: "Compact creator browsing with proof.",
    image: "./atribe_design_system/creator_discovery/screen.png",
  },
  {
    title: "Creator Selection",
    note: "Low-friction handoff into routing.",
    image: "./atribe_design_system/creator_selection/screen.png",
  },
  {
    title: "Supporter Home",
    note: "Audience home view and link curation.",
    image: "./atribe_design_system/home_supporter_view/screen.png",
  },
  {
    title: "Creator Home",
    note: "Overview focused on creator actions.",
    image: "./atribe_design_system/home_creator_view/screen.png",
  },
  {
    title: "Affiliate Links",
    note: "Per-brand payout mapping and tools.",
    image: "./atribe_design_system/add_affiliate_links/screen.png",
  },
  {
    title: "Feedback",
    note: "In-product sentiment and UX listening.",
    image: "./atribe_design_system/feedback_ui/screen.png",
  },
  {
    title: "Onboarding",
    note: "Intent-driven setup frames the network.",
    image: "./atribe_design_system/creator_onboarding_1/screen.png",
  },
  {
    title: "Login Screen 1",
    note: "Authentication entry point variant.",
    image: "./atribe_design_system/login_screen_1/screen.png",
  },
  {
    title: "Login Screen 2",
    note: "Alternate auth flow composition.",
    image: "./atribe_design_system/login_screen_2/screen.png",
  },
  {
    title: "Intent Select 1",
    note: "Role-based entry routing variant 1.",
    image: "./atribe_design_system/intent_selection_1/screen.png",
  },
  {
    title: "Intent Select 2",
    note: "Role-based entry routing variant 2.",
    image: "./atribe_design_system/intent_selection_2/screen.png",
  },
  {
    title: "Intent Select 3",
    note: "Role-based entry routing variant 3.",
    image: "./atribe_design_system/intent_selection_3/screen.png",
  },
  {
    title: "Add Brands",
    note: "Brand connection setup flow.",
    image: "./atribe_design_system/add_brands_screen/screen.png",
  },
  {
    title: "Add Socials",
    note: "Social account linking interface.",
    image: "./atribe_design_system/Add_socials_screen/screen.png",
  },
];

const npireAssets = [
  {
    title: "Wallet Home",
    note: "Balance-first landing state.",
    image: "./stitch_npire_blockchain_wallet/asset_dashboard/screen.png",
  },
  {
    title: "Transfer",
    note: "Funds movement with focused flow.",
    image: "./stitch_npire_blockchain_wallet/transfer_screen/screen.png",
  },
  {
    title: "Seed Phrase",
    note: "Security-first recovery workflow.",
    image: "./stitch_npire_blockchain_wallet/seed_phrase_backup/screen.png",
  },
  {
    title: "Asset Graph",
    note: "Market performance tracking.",
    image: "./stitch_npire_blockchain_wallet/asset_price_graph/screen.png",
  },
  {
    title: "Sell Asset",
    note: "Disposition state with wallet chrome.",
    image:
      "./stitch_npire_blockchain_wallet/sell_asset_standardized_header/screen.png",
  },

  {
    title: "Dashboard Header",
    note: "Refined balance view.",
    image:
      "./stitch_npire_blockchain_wallet/asset_dashboard_standardized_header/screen.png",
  },
  {
    title: "Hero Image Update",
    note: "Alternate brand entry composition.",
    image:
      "./stitch_npire_blockchain_wallet/npire_landing_hero_image_update/screen.png",
  },
  {
    title: "Wallet Home",
    note: "Balance-first landing state.",
    image: "./stitch_npire_blockchain_wallet/asset_dashboard/screen.png",
  },

  {
    title: "Backup Header",
    note: "Standardized security backup view.",
    image:
      "./stitch_npire_blockchain_wallet/seed_phrase_backup_standardized_header/screen.png",
  },
  // {
  //   title: "Price Graph Header",
  //   note: "Graph view with standardized header.",
  //   image:
  //     "./stitch_npire_blockchain_wallet/asset_price_graph_standardized_header/screen.png",
  // },
];

const remoAssets = [
  {
    title: "Sweet Crusheez Home",
    note: "Friendly storefront and featured drinks.",
    image: "./stitch_dynamic_app_theme_engine 2/sweet_crusheez_home/screen.png",
  },
  {
    title: "Menu",
    note: "Catalog browsing and category rhythm.",
    image: "./stitch_dynamic_app_theme_engine 2/menu/screen.png",
  },
  {
    title: "Product Detail",
    note: "Flavor-specific landing for a featured blend.",
    image: "./stitch_dynamic_app_theme_engine 2/mango_cane_crush/screen.png",
  },
  {
    title: "Choose Store",
    note: "Pickup context and fulfillment selection.",
    image: "./stitch_dynamic_app_theme_engine 2/choose_store/screen.png",
  },
  {
    title: "Cart",
    note: "Pre-checkout review and quantity management.",
    image: "./stitch_dynamic_app_theme_engine 2/your_cart/screen.png",
  },
  {
    title: "Checkout",
    note: "Purchase confirmation and payment handoff.",
    image: "./stitch_dynamic_app_theme_engine 2/checkout/screen.png",
  },
  {
    title: "Track Order",
    note: "Live fulfillment and delivery progress.",
    image: "./stitch_dynamic_app_theme_engine 2/track_order/screen.png",
  },
  {
    title: "Order Confirmed",
    note: "Completion state with reassuring closure.",
    image: "./stitch_dynamic_app_theme_engine 2/order_confirmed/screen.png",
  },

  // Duplicate for seamless 16-card layout/carousel
  {
    title: "Sweet Crusheez Home",
    note: "Friendly storefront and featured drinks.",
    image: "./stitch_dynamic_app_theme_engine 2/sweet_crusheez_home/screen.png",
  },
  {
    title: "Menu",
    note: "Catalog browsing and category rhythm.",
    image: "./stitch_dynamic_app_theme_engine 2/menu/screen.png",
  },
  {
    title: "Product Detail",
    note: "Flavor-specific landing for a featured blend.",
    image: "./stitch_dynamic_app_theme_engine 2/mango_cane_crush/screen.png",
  },
  {
    title: "Choose Store",
    note: "Pickup context and fulfillment selection.",
    image: "./stitch_dynamic_app_theme_engine 2/choose_store/screen.png",
  },
  {
    title: "Cart",
    note: "Pre-checkout review and quantity management.",
    image: "./stitch_dynamic_app_theme_engine 2/your_cart/screen.png",
  },
  {
    title: "Checkout",
    note: "Purchase confirmation and payment handoff.",
    image: "./stitch_dynamic_app_theme_engine 2/checkout/screen.png",
  },
  {
    title: "Track Order",
    note: "Live fulfillment and delivery progress.",
    image: "./stitch_dynamic_app_theme_engine 2/track_order/screen.png",
  },
  {
    title: "Order Confirmed",
    note: "Completion state with reassuring closure.",
    image: "./stitch_dynamic_app_theme_engine 2/order_confirmed/screen.png",
  },
];

export const projects = {
  atribe: {
    key: "atribe",
    eyebrow: "Atribe",
    tagline: "Affiliate engine",
    headline: "Shoppers, brands, and creators in one flow.",
    description:
      "Atribe connects shoppers, brands, and creators through one mobile-first attribution flow.",
    cards: [
      {
        label: "Category",
        value: "Affiliate engine\nCreator commerce platform",
      },
      {
        label: "Web stack",
        value: "React, Vite, TypeScript\nShopify-connected web flows",
      },
      {
        label: "Mobile stack",
        value:
          "React Native, Expo, TypeScript\nMobile-first onboarding and routing",
      },
      {
        label: "Deliverables",
        value: "Product system design\niOS and Android app flows",
      },
    ],
    callout:
      "A product system where one storefront action can unfold into creator discovery, attribution, and brand-side execution.",
    assets: mobileScreens("atribe", atribeAssets),
    theme: "atribe",
  },
  npire: {
    key: "npire",
    eyebrow: "Npire",
    tagline: "Web3 wallet",
    headline: "A modern wallet built for clarity and trust.",
    description:
      "Npire is a modern wallet experience for tracking assets, moving funds, and managing account security with confidence.",
    cards: [
      { label: "Category", value: "Web3 wallet\nFinancial product design" },
      {
        label: "Web stack",
        value:
          "Flutter Web, Dart\nPortfolio dashboards, charts, wallet actions",
      },
      {
        label: "Mobile stack",
        value:
          "Flutter, Dart, secure storage\nTransfer, backup, and transaction flows",
      },
      {
        label: "Deliverables",
        value: "Wallet UI system\nWeb, iOS, and Android concepts",
      },
    ],
    callout:
      "A wallet experience that balances futuristic branding with the everyday clarity users need to move and monitor assets.",
    assets: mobileScreens("npire", npireAssets),
    theme: "npire",
  },
  remo: {
    key: "remo",
    eyebrow: "Remo",
    tagline: "Restaurant management",
    headline: "One platform for every restaurant operation.",
    description:
      "Remo gives restaurant teams one place to manage menus, inventory, franchises, and staff operations.",
    cards: [
      {
        label: "Category",
        value: "Restaurant operations platform\nAdmin and management system",
      },
      {
        label: "Web stack",
        value:
          "React, Vite, TypeScript\nDashboard UI, reporting, multi-location management",
      },
      {
        label: "Mobile stack",
        value:
          "React Native, Expo, TypeScript\nStaff tasks, approvals, live operational updates",
      },
      {
        label: "Deliverables",
        value: "Operations dashboard\nNative desktop, iOS, and Android flows",
      },
    ],
    callout:
      "A restaurant management system that brings menu, inventory, franchise, and staff operations into one unified platform.",
    assets: mobileScreens("remo", remoAssets),
    theme: "remo",
  },
  babel: {
    key: "babel",
    eyebrow: "Babel",
    tagline: "Agent workspace",
    headline: "Project context for coding agents.",
    description:
      "Babel keeps project files, conversations, and tasks together so a developer can resume an agent’s work in context.",
    cards: [
      { label: "Category", value: "Developer tools\nAgent orchestration" },
      { label: "Web stack", value: "React, TypeScript\nCodeMirror editor" },
      { label: "Desktop stack", value: "Tauri, Python\nSQLite session history" },
      { label: "Deliverables", value: "Threaded chat, code editor\nAction Boards" },
    ],
    callout:
      "A developer can reopen a session, trace how a component gets its data, and inspect the source in the same workspace.",
    assets: desktopScreens("babel", [
      ["action-board", "Action Board"],
      ["editor", "Code editor"],
      ["conversation", "Threaded chat"],
      ["home", "Workspace home"],
      ["command-palette", "Command palette"],
      ["schedules", "Automations"],
      ["runtime", "Runtime providers"],
      ["sessions", "Chat sessions"],
      ["workers", "Specialist workers"],
      ["skills", "Skills and tools"],
      ["integrations", "Service integrations"],
      ["master-board", "Master Board"],
      ["workspace-setup", "Project import"],
      ["permission-settings", "Permissions"],
      ["workspace-settings", "Workspace settings"],
      ["appearance", "Theme library"],
    ]),
    theme: "babel",
    screenFormat: "landscape",
  },
  agora: {
    key: "agora",
    eyebrow: "Agora",
    tagline: "Marketing operations",
    headline: "Brand creation and marketing agent",
    description:
      "Agora gives marketing teams a place to define a brand palette, brief a campaign, and review the creative work.",
    cards: [
      { label: "Category", value: "Marketing operations\nCampaign planning" },
      { label: "Web stack", value: "React, TypeScript\nReact Native Web" },
      { label: "Backend stack", value: "Node.js, Supabase\nPostgreSQL" },
      { label: "Deliverables", value: "Brand kit builder\nCampaign dashboard" },
    ],
    callout:
      "The campaign brief pairs product references with visual inspiration and lets the team choose how many creative variations to prepare.",
    assets: desktopScreens("agora", [
      ["brand-palette", "Brand palette"],
      ["dashboard", "Campaign dashboard"],
      ["campaign-builder", "Campaign builder"],
      ["campaigns", "Campaign list"],
      ["brand-kit", "Brand kit"],
      ["brand-direction", "Mood board"],
      ["business-profile", "Business profile"],
      ["connections", "Connected accounts"],
      ["campaign-brief", "Campaign onboarding"],
      ["channel-setup", "Targeting and channels"],
      ["asset-review", "Creative selection"],
      ["copy-review", "Copy review"],
      ["approvals", "Campaign approvals"],
      ["assistant", "Ask Agora"],
      ["analytics", "Performance metrics"],
      ["settings", "Funding settings"],
    ]),
    theme: "agora",
    screenFormat: "landscape",
  },
  ego: {
    key: "ego",
    eyebrow: "Ego",
    tagline: "Desktop companion",
    headline: "Always on AI agent",
    description:
      "Ego pairs a desktop pet with chat. Share a window, mark a detail, or explore an answer on an interactive canvas.",
    cards: [
      { label: "Category", value: "Desktop assistant\nPersonal memory" },
      { label: "Interface", value: "React, TypeScript\nInteractive canvases" },
      { label: "Desktop stack", value: "Tauri, Rust\nNative macOS integration" },
      { label: "Deliverables", value: "Desktop companion\nAnnotations and memory review" },
    ],
    callout:
      "A question about a floor plan becomes a canvas you can mark up and reopen from the conversation that created it.",
    assets: desktopScreens("ego", [
      ["conversation", "Saved conversation"],
      ["canvas", "Interactive canvas"],
      ["desktop-markup", "Desktop markup"],
      ["memory", "Memory review"],
      ["chat-wheel", "Conversation wheel"],
      ["composer", "Quick composer"],
      ["task-progress", "Task in progress"],
      ["transcript", "Chat transcript"],
      ["history", "Conversation history"],
      ["background-work", "Background watches"],
      ["background-results", "Saved results"],
      ["activity", "Task outcomes"],
      ["runtime", "Model settings"],
      ["permissions", "Privacy controls"],
      ["workspace", "Workspace tools"],
      ["appearance", "Pet appearance"],
    ]),
    theme: "ego",
    screenFormat: "landscape",
  },
  "vox-populi": {
    key: "vox-populi",
    eyebrow: "Vox Populi",
    tagline: "AI dubbing",
    headline: "New words, same rhythm.",
    description:
      "Vox Populi dubs speech into Tamil, Telugu, Hindi, Malayalam, or English, matching the speaker’s timing.",
    cards: [
      { label: "Category", value: "Audio production\nVST3 plug-in" },
      { label: "macOS stack", value: "C++, JUCE\nAVFoundation" },
      { label: "Audio engine", value: "Gemini\nSignalsmith Stretch" },
      { label: "Deliverables", value: "WAV voice track\nTwo SRT files" },
    ],
    callout:
      "Play a phrase in Tamil, then preview its Malayalam dub.",
    assets: desktopScreens("vox-populi", [
      ["recording", "Waveform and language selection"],
      ["review", "English to Tamil transcript review"],
      ["malayalam", "Tamil to Malayalam dub"],
      ["pitch", "Vocal pitch adjustment"],
      ["export", "Audio and subtitle export"],
      ["import", "Audio or video import"],
    ]),
    theme: "vox-populi",
    screenFormat: "landscape",
  },
};
