/**
 * Utility function to create a URL for a local video file
 * @param filePath The path to the local video file
 * @returns A URL that can be used in a video element's src attribute
 */
export const createLocalVideoUrl = (filePath: string): string => {
  try {
    // For security reasons, browsers don't allow direct access to local files
    // In a real application, you would serve the video from a server or use a blob URL
    // This is a simplified example for demonstration purposes
    return filePath;
  } catch (error) {
    console.error('Error creating video URL:', error);
    return '';
  }
};