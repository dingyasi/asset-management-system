const moment = require('moment');
const db = require('../config/database');

const generateAssetNo = () => {
  return new Promise((resolve, reject) => {
    const dateStr = moment().format('YYYYMMDD');
    const prefix = `AST-${dateStr}-`;
    
    db.get(
      `SELECT asset_no FROM assets WHERE asset_no LIKE ? ORDER BY asset_no DESC LIMIT 1`,
      [`${prefix}%`],
      (err, row) => {
        if (err) {
          reject(err);
          return;
        }
        
        let sequence = 1;
        if (row) {
          const parts = row.asset_no.split('-');
          const lastSeq = parseInt(parts[2], 10);
          sequence = lastSeq + 1;
        }
        
        const sequenceStr = String(sequence).padStart(3, '0');
        resolve(`${prefix}${sequenceStr}`);
      }
    );
  });
};

module.exports = {
  generateAssetNo
};
