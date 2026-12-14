/**
 * 原産国の選択肢と保存用コードを定義する。
 */
export const originOptions = [
  { value: "BOLIVIA", label: "Bolivia" },
  { value: "BRAZIL", label: "Brazil" },
  { value: "BURUNDI", label: "Burundi" },
  { value: "COLOMBIA", label: "Colombia" },
  { value: "COSTA_RICA", label: "Costa Rica" },
  { value: "ECUADOR", label: "Ecuador" },
  { value: "EL_SALVADOR", label: "El Salvador" },
  { value: "ETHIOPIA", label: "Ethiopia" },
  { value: "GUATEMALA", label: "Guatemala" },
  { value: "HONDURAS", label: "Honduras" },
  { value: "INDIA", label: "India" },
  { value: "INDONESIA", label: "Indonesia" },
  { value: "KENYA", label: "Kenya" },
  { value: "MEXICO", label: "Mexico" },
  { value: "NICARAGUA", label: "Nicaragua" },
  { value: "PANAMA", label: "Panama" },
  { value: "PAPUA_NEW_GUINEA", label: "Papua New Guinea" },
  { value: "PERU", label: "Peru" },
  { value: "RWANDA", label: "Rwanda" },
  { value: "TANZANIA", label: "Tanzania" },
  { value: "TIMOR_LESTE", label: "Timor-Leste" },
  { value: "UGANDA", label: "Uganda" },
  { value: "VIETNAM", label: "Vietnam" },
  { value: "YEMEN", label: "Yemen" },
] as const;

/**
 * 精製方法の選択肢と保存用コードを定義する。
 */
export const processingMethodOptions = [
  { value: "WASHED", label: "Washed" },
  { value: "NATURAL", label: "Natural" },
  { value: "HONEY", label: "Honey" },
  { value: "PULPED_NATURAL", label: "Pulped Natural" },
  { value: "WET_HULLED", label: "Wet Hulled" },
] as const;

/**
 * 品種の選択肢と保存用コードを定義する。
 */
export const varietyOptions = [
  { value: "BOURBON", label: "Bourbon" },
  { value: "CASTILLO", label: "Castillo" },
  { value: "CATUAI", label: "Catuai" },
  { value: "CATURRA", label: "Caturra" },
  { value: "GESHA", label: "Gesha" },
  { value: "MARAGOGYPE", label: "Maragogype" },
  { value: "MUNDO_NOVO", label: "Mundo Novo" },
  { value: "PACAMARA", label: "Pacamara" },
  { value: "PACAS", label: "Pacas" },
  { value: "SL28", label: "SL28" },
  { value: "SL34", label: "SL34" },
  { value: "TYPICA", label: "Typica" },
  { value: "VILLA_SARCHI", label: "Villa Sarchi" },
] as const;
/**
 * 焙煎度の選択肢と保存用コードを定義する。
 */
export const roastLevels = [
  { value: "LIGHT", label: "Light" },
  { value: "MEDIUM_LIGHT", label: "Medium Light" },
  { value: "MEDIUM", label: "Medium" },
  { value: "MEDIUM_DARK", label: "Medium Dark" },
  { value: "DARK", label: "Dark" },
] as const;
