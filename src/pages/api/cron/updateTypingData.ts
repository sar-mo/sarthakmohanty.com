import fs from 'fs';

const baseAPIurl = "https://api.monkeytype.com";
const apeKey = "REDACTED_MONKEYTYPE_APE_KEY";
const data =  fetch(baseAPIurl + "/users/stats/", {
  headers: {
    Authorization: `ApeKey ${apeKey}`,
  }
}, ).then(res => res.json()).then(res => {
    fs.writeFileSync('src/data/typingData.json', JSON.stringify(res, null, 2));
    console.log("Updated typingData.json");
  }).catch(err => console.log(err))