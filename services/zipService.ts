
import JSZip from 'jszip';

interface ImageFile {
    name: string;
    url: string;
}

export const generateZip = async (images: ImageFile[], zipFilename: string = 'images.zip') => {
    const zip = new JSZip();

    // Fetch and add images
    const promises = images.map(async (img) => {
        try {
            const response = await fetch(img.url);
            const blob = await response.blob();
            zip.file(img.name, blob);
        } catch (e) {
            console.error(`Failed to add ${img.name} to zip`, e);
        }
    });

    await Promise.all(promises);

    const content = await zip.generateAsync({ type: 'blob' });
    
    // Trigger download
    const link = document.createElement('a');
    link.href = URL.createObjectURL(content);
    link.download = zipFilename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
};
