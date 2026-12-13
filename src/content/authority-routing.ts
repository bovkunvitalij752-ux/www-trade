export const authorityIds=['municipality','environment','veterinary','customs','health','emergencies','tax','justice'] as const;
export type AuthorityId=typeof authorityIds[number];

// Original item numbers from the user's working checklist. A shared document
// may be reviewed by several bodies; these groups do not identify its issuer.
export const authorityRouting:Record<AuthorityId,{main:readonly number[];clarify:readonly number[];related:readonly number[];sources:readonly string[]}>={
 municipality:{main:[1,2,3],clarify:[],related:[15,16],sources:['https://minstroy.gov.kg/ru/department/64/show','https://dga.kg/regionalnye-upravleniya/']},
 environment:{main:[4,5,6,9,11,13],clarify:[],related:[3,10,17,18,21],sources:['https://www.gov.kg/ru/npa/s/4794','https://cites.mnr.gov.kg/']},
 veterinary:{main:[7,8,14],clarify:[],related:[3,9,10,13,19,20,21],sources:['https://elicense.gov.kg/license/id/605','https://vet.gov.kg/']},
 customs:{main:[12],clarify:[],related:[7,8,9,10,11,17,18,20],sources:['https://www.customs.gov.kg/','https://info.trade.kg/']},
 health:{main:[15],clarify:[17,18,19],related:[3,14,20,21],sources:['https://sanepid.kg/','https://egov.kg/ru/ministry/health']},
 emergencies:{main:[16],clarify:[],related:[3,21],sources:['https://www.mchs.gov.kg/ru/about/']},
 tax:{main:[22],clarify:[],related:[20],sources:['https://kenesh.salyk.kg/documents/29?versionId=299']},
 justice:{main:[22],clarify:[],related:[20,21],sources:['https://www.gov.kg/ru/npa/s/4797','https://egov.kg/ru/ministry/justice']}
};
