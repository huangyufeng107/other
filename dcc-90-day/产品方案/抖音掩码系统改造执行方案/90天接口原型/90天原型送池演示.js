// Fixture data for the offline prototype. Production channel resolution uses the existing shared SC tool.
const demoPoolEntries = {
  E2: ['广告投放抖音号', 'DEMO-SC-E2'],
  E3: ['日产总部抖音号', 'DEMO-SC-E3'],
  E4: ['日产店端抖音号', 'DEMO-SC-E4'],
  E5: ['启辰店端抖音号', 'DEMO-SC-E5'],
  E6: ['东风南方抖音号', 'C2024-51808-8373-210-2662488'],
  E7: ['启辰抖店官方店', 'DEMO-SC-E7'],
  E8: ['日产新能源经销商', 'DEMO-SC-E8']
};
const demoChannelsBySc = Object.fromEntries([
  ...Object.values(demoPoolEntries).map(([, smartcode]) => [smartcode, 'R10']),
  ['DEMO-SC-0401', 'R4'],
  ['DEMO-SC-0601', 'R6'],
  ['DEMO-SC-1101', 'R11'],
  ['DEMO-SC-1201', 'R12']
]);
const demoUnmappedSc = {燃油车:'DEMO-SC-ICE-UNMAPPED', 新能源车:'DEMO-SC-UNMAPPED'};

function demoPoolSourceId(leadId) {
  return leadId.startsWith('DY-DEMO-')
    ? leadId.replace('DY-DEMO-', 'SOURCE-DEMO-')
    : leadId.replace('DEMO-', 'DEMO-SOURCE-');
}
