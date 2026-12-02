const riftObjective = /\b(?:smite|jungle|jungler|dragons?|drakes?|baron|herald|gromp|raptors?|krugs?|scuttle|teleport|wards?|ward[ -]?hop|trinket)\b|\b(?:blue|red)\s+buff\b/i;
const koreanRiftObjective = /강타|정글|드래곤|용스틸|용둥지|바론|내셔|전령|두꺼비|칼날부리|바위게|순간이동|텔레포트|텔포|블루버프|레드버프|와드/;

export function isAramCombo({ title }) {
  return !riftObjective.test(title)
    && !koreanRiftObjective.test(title.normalize('NFC').replace(/\s+/g, ''));
}
