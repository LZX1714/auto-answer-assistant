const chaoxing = require('./chaoxing');
const yuketang = require('./yuketang');

const sites = [chaoxing, yuketang];

module.exports = {
  sites,
  matchSite(url) {
    return sites.find((s) => s.match(url));
  }
};
