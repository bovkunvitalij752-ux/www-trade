export const authorityIds=['municipality','environment','veterinary','customs','health','emergencies','tax','justice'] as const;
export type AuthorityId=typeof authorityIds[number];

// Revised 22-item checklist for local-origin animals and captive breeding.
// A shared document
// may be reviewed by several bodies; these groups do not identify its issuer.
export const authorityRouting:Record<AuthorityId,{main:readonly number[];clarify:readonly number[];related:readonly number[];sources:readonly string[]}>={
 municipality:{main:[1,2,3],clarify:[],related:[15,16],sources:['https://minstroy.gov.kg/ru/department/64/show','https://dga.kg/regionalnye-upravleniya/']},
 environment:{main:[4,5,6,9,10,11,12,13],clarify:[],related:[3,17,18,20,21],sources:['https://cbd.minjust.gov.kg/51-686/edition/50878/ru','https://elicense.gov.kg/views/A','https://faolex.fao.org/docs/pdf/kyr109411.pdf']},
 veterinary:{main:[7,8,14],clarify:[],related:[3,9,11,12,13,19,20,21],sources:['https://vet.gov.kg/','https://cbd.minjust.gov.kg/51-686/edition/50878/ru']},
 customs:{main:[],clarify:[],related:[],sources:['https://www.customs.gov.kg/']},
 health:{main:[15],clarify:[17,18,19],related:[3,14,20,21],sources:['https://sanepid.kg/','https://egov.kg/ru/ministry/health']},
 emergencies:{main:[16],clarify:[],related:[3,21],sources:['https://www.mchs.gov.kg/ru/about/']},
 tax:{main:[22],clarify:[],related:[20],sources:['https://kenesh.salyk.kg/documents/29?versionId=299']},
 justice:{main:[22],clarify:[],related:[20,21],sources:['https://www.gov.kg/ru/npa/s/4797','https://egov.kg/ru/ministry/justice']}
};
