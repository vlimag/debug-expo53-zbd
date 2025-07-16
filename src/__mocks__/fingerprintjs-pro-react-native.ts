// src/__mocks__/fingerprintjs-pro-react-native.js
const mockFingerprintClient = {
  getVisitorData: jest.fn().mockResolvedValue({
    visitorId: 'test-visitor-id',
    confidence: { score: 1 },
    visitorFound: true,
  }),
};

class FingerprintJsProAgent {
  config: any;
  constructor(config) {
    this.config = config;
  }

  getVisitorData() {
    return Promise.resolve({});
  }
}

const Tags = {};
const VisitorData = {};

export { FingerprintJsProAgent, Tags, VisitorData };
export default mockFingerprintClient;
