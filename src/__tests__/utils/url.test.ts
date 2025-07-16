/* eslint-env jest */
import { isValidUrl, isValidImageUrl } from '../../utils/url';

describe('URL Validation Utilities', () => {
  describe('isValidUrl', () => {
    it('should return true for valid urls', () => {
      expect(isValidUrl('https://www.google.com')).toBeTruthy();
      expect(isValidUrl('http://example.com')).toBeTruthy();
    });
    it('should return false for invalid urls', () => {
      expect(isValidUrl('htp:/invalid.com')).toBeFalsy();
      expect(isValidUrl('invalid')).toBeFalsy();
    });
  });
  describe('isValidImageUrl', () => {
    it('should return true for valid image urls', () => {
      expect(isValidImageUrl('https://www.google.com/image.png')).toBeTruthy();
      expect(isValidImageUrl('http://example.com/path/to/image.jpeg')).toBeTruthy();
    });
    it('should return false for non-image urls', () => {
      expect(isValidImageUrl('https://www.google.com')).toBeFalsy();
      expect(isValidImageUrl('http://example.com/path/to/file.txt')).toBeFalsy();
    });
    it('should return false for invalid urls', () => {
      expect(isValidImageUrl('htp:/invalid.com/image.png')).toBeFalsy();
      expect(isValidImageUrl('invalid')).toBeFalsy();
    });
  });
});
