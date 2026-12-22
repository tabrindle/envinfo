const utils = require('../src/utils');
const browsers = require('../src/helpers/browsers');

describe('Firefox detection on Linux', () => {
  const originalIsLinux = utils.isLinux;
  const originalIsMacOS = utils.isMacOS;
  const originalIsWindows = utils.isWindows;

  beforeEach(() => {
    utils.isLinux = true;
    utils.isMacOS = false;
    utils.isWindows = false;
  });

  afterEach(() => {
    utils.isLinux = originalIsLinux;
    utils.isMacOS = originalIsMacOS;
    utils.isWindows = originalIsWindows;
    jest.restoreAllMocks();
  });

  const mockBinaries = installed =>
    jest.spyOn(utils, 'run').mockImplementation(cmd => {
      const binary = cmd.split(' ')[0];
      return Promise.resolve(installed[binary] || '');
    });

  test('only firefox installed: Developer Edition is not reported', () => {
    mockBinaries({ firefox: 'Mozilla Firefox 153.0.1' });
    return Promise.all([browsers.getFirefoxInfo(), browsers.getFirefoxDeveloperEditionInfo()]).then(
      ([firefox, devEdition]) => {
        expect(firefox).toEqual(['Firefox', '153.0.1', 'N/A']);
        expect(devEdition).toEqual(['Firefox Developer Edition', 'Not Found']);
      }
    );
  });

  test('only firefox-developer-edition installed: Developer Edition is reported', () => {
    mockBinaries({ 'firefox-developer-edition': 'Mozilla Firefox 153.0b13' });
    return Promise.all([browsers.getFirefoxInfo(), browsers.getFirefoxDeveloperEditionInfo()]).then(
      ([firefox, devEdition]) => {
        expect(firefox).toEqual(['Firefox', 'Not Found']);
        expect(devEdition).toEqual(['Firefox Developer Edition', '153.0b13', 'N/A']);
      }
    );
  });
});
