const mockColors = {
  dominant: '#FFFFFF',
  average: '#EEEEEE',
  vibrant: '#FF0000',
  darkVibrant: '#800000',
  lightVibrant: '#FFB6C6',
  darkMuted: '#696969',
  lightMuted: '#D3D3D3',
  muted: '#808080',
  platform: 'android',
};

export const getColors = jest.fn().mockResolvedValue(mockColors);

// Example test file showing usage
describe('Image Colors Tests', () => {
  beforeEach(() => {
    // Clear mock calls between tests
    getColors.mockClear();
  });

  it('should get colors from an image', async () => {
    const result = await getColors('path/to/image.jpg');

    expect(getColors).toHaveBeenCalledWith('path/to/image.jpg');
    expect(result).toEqual(mockColors);
  });

  it('should handle custom mock values', async () => {
    // Override mock for specific test
    getColors.mockResolvedValueOnce({
      ...mockColors,
      dominant: '#000000',
      vibrant: '#0000FF',
    });

    const result = await getColors('path/to/other-image.jpg');

    expect(result.dominant).toBe('#000000');
    expect(result.vibrant).toBe('#0000FF');
  });

  it('should handle errors', async () => {
    // Mock rejection for error testing
    getColors.mockRejectedValueOnce(new Error('Failed to process image'));

    await expect(getColors('invalid/path.jpg')).rejects.toThrow('Failed to process image');
  });
});
