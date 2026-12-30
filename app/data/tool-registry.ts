import { imageToolIds } from '../lib/image-plan'
import { pdfToolIds } from '../lib/pdf-plan'
export type Category = 'images' | 'pdf'
export type Setting = { key: string; label: string; type: 'range' | 'number' | 'select' | 'checkbox' | 'text'; value: string | number | boolean; options?: string[]; min?: number; max?: number; unit?: string }
export type Tool = {
  id: string; slug: string; name: string; description: string; category: Category; subcategory: string
  icon: string; acceptedFormats: string; multipleFiles: boolean; featured: boolean
  relatedTools: string[]; settings: Setting[]; instructions: string[]; status: 'ready' | 'planned'
}

type Entry = [string, string, string, string]
const imageEntries: Entry[] = [
  ['Image Compress','Compress','minimize','Reduce image file size with adjustable quality.'],
  ['Image Resize','Edit','scan','Change pixel dimensions while keeping the proportions you choose.'],
  ['Image Convert','Convert','refresh','Change an image to a different file format.'],
  ['Photo Editor','Edit','sliders','Adjust and refine a photo in one workspace.'],
  ['Image Crop','Edit','crop','Trim an image to the area you need.'],
  ['Image Rotate','Edit','rotate','Turn an image to a new orientation.'],
  ['Image Transform','Edit','move','Adjust image size, position, and orientation.'],
  ['Image Flip','Edit','flip','Mirror an image horizontally or vertically.'],
  ['Image Viewer','Edit','eye','Inspect an image and its dimensions.'],
  ['Image Compare','Edit','columns','View two images side by side.'],
  ['Image Dimensions','Metadata','ruler','Check an image’s width and height in pixels.'],
  ['Image Optimizer','Compress','sparkles','Prepare smaller images for sharing or publishing.'],
  ['Batch Images','Batch','layers','Manage a group of images in one workspace.'],
  ['Batch Resize','Batch','scan','Resize several images with the same dimensions.'],
  ['Batch Convert','Batch','refresh','Convert several images to one output format.'],
  ['Batch Compress','Batch','minimize','Reduce the size of multiple images together.'],
  ['Batch Rotate','Batch','rotate','Apply the same rotation to a group of images.'],
  ['Batch Crop','Batch','crop','Crop multiple images to a consistent frame.'],
  ['Image Metadata','Metadata','info','Inspect file details and embedded image metadata.'],
  ['Remove Metadata','Metadata','shield','Remove identifying metadata before sharing an image.'],
  ['Image Redact','Edit','shield','Cover sensitive areas of an image.'],
  ['Image Pixelate','Edit','grid','Obscure selected details with pixelation.'],
  ['Signature Extractor','Edit','pen','Isolate a signature from an image.'],
  ['JPG to PNG','Convert','refresh','Save a JPG image as a PNG file.'],
  ['PNG to JPG','Convert','refresh','Save a PNG image as a JPG file.'],
  ['JPG to WebP','Convert','refresh','Convert a JPG image to WebP.'],
  ['PNG to WebP','Convert','refresh','Convert a PNG image to WebP.'],
  ['WebP to JPG','Convert','refresh','Convert a WebP image to JPG.'],
  ['WebP to PNG','Convert','refresh','Convert a WebP image to PNG.'],
  ['AVIF to JPG','Convert','refresh','Convert an AVIF image to JPG.'],
  ['AVIF to PNG','Convert','refresh','Convert an AVIF image to PNG.'],
  ['BMP to PNG','Convert','refresh','Convert a BMP image to PNG.'],
  ['GIF to PNG','Convert','refresh','Save a GIF frame as a PNG image.'],
  ['SVG to PNG','Convert','refresh','Render an SVG as a PNG image.'],
  ['Image to Base64','Convert','code','Encode an image as a Base64 string.'],
  ['Image to ICO','Convert','app','Create an ICO file from an image.'],
  ['Image Watermark','Edit','stamp','Place a visible watermark on an image.'],
  ['Image Filters','Edit','sliders','Apply color and tone filters to an image.'],
  ['Image Effects','Edit','sparkles','Explore visual effects for an image.'],
  ['Grayscale Image','Edit','palette','Remove color from an image.'],
  ['Sepia Filter','Edit','palette','Give an image a warm sepia tone.'],
  ['Invert Image','Edit','palette','Reverse the colors in an image.'],
  ['Duotone Generator','Generate','palette','Map image tones to two colors.'],
  ['Posterize Image','Edit','palette','Reduce an image to broad bands of color.'],
  ['Threshold Image','Edit','sliders','Turn image tones into a high contrast mask.'],
  ['Emboss Image','Edit','sparkles','Add an embossed relief effect to an image.'],
  ['Edge Detection','Edit','scan','Highlight the outlines in an image.'],
  ['Photo to Sketch','Edit','pen','Turn a photo into a sketch style image.'],
  ['Halftone Generator','Generate','grid','Create a printed dot pattern from an image.'],
  ['Pixel Art Maker','Generate','grid','Create a pixel art version of an image.'],
  ['Colorize Image','Edit','palette','Add color to a monochrome image.'],
  ['Vignette Effect','Edit','circle','Shade image edges to focus attention.'],
  ['Film Grain','Edit','sparkles','Add a fine grain texture to an image.'],
  ['Blur Image','Edit','sliders','Soften image details with blur.'],
  ['Sharpen Image','Edit','sliders','Increase the definition of image edges.'],
  ['Gamma Correction','Edit','sliders','Adjust image midtones with gamma controls.'],
  ['Hue Shift','Edit','palette','Shift the colors of an image.'],
  ['Solarize Image','Edit','palette','Reverse selected tones for a solarized effect.'],
  ['Image Split','Edit','columns','Divide one image into separate pieces.'],
  ['Image Combine','Edit','layers','Arrange multiple images into one output.'],
  ['Contact Sheet','Generate','grid','Arrange image thumbnails on a single sheet.'],
  ['Image Border','Edit','square','Add a border around an image.'],
  ['Rounded Corners','Edit','square','Shape image corners for export.'],
  ['Circle Crop','Edit','circle','Crop an image into a circular frame.'],
  ['Sprite Sheet Generator','Generate','grid','Arrange image frames into a sprite sheet.'],
  ['Color Extractor','Metadata','palette','Pick colors from an image.'],
  ['Image Palette','Metadata','palette','See the main colors used in an image.'],
  ['Color Blindness Simulator','Edit','eye','Preview how image colors may appear with color vision differences.'],
  ['Favicon Generator','Generate','app','Prepare a website favicon from an image.'],
  ['Text Favicon','Generate','type','Create a favicon from a letter or short text.'],
  ['App Icon Generator','Generate','app','Prepare an image for app icon sizes.'],
  ['Placeholder Image','Generate','image','Create a simple placeholder image.'],
  ['Background Generator','Generate','image','Create a background image for layouts.'],
  ['Mesh Gradient Generator','Generate','palette','Create a soft mesh color background.'],
  ['Pattern Generator','Generate','grid','Create a repeatable visual pattern.'],
  ['Noise Texture Generator','Generate','sparkles','Create a subtle noise texture.'],
  ['CSS Pattern Generator','Generate','code','Create a pattern for a CSS background.'],
  ['Screenshot Studio','Edit','monitor','Prepare a screenshot for presentation.'],
  ['Screenshot Stitch Vertical','Edit','layers','Join screenshots in a vertical strip.'],
  ['Screenshot Stitch Horizontal','Edit','layers','Join screenshots in a horizontal strip.'],
  ['Browser Mockup','Generate','monitor','Place a screenshot in a browser frame.'],
  ['macOS Window Frame','Generate','monitor','Frame a screenshot as a macOS window.'],
  ['Windows Window Frame','Generate','monitor','Frame a screenshot as a Windows window.'],
  ['Phone Mockup','Generate','smartphone','Place a screenshot in a phone frame.'],
  ['Laptop Mockup','Generate','monitor','Place a screenshot in a laptop frame.'],
  ['Remove Background','Edit','eraser','Separate a subject from its background.'],
  ['Remove White Background','Edit','eraser','Make a white image background transparent.'],
  ['Green Screen Remover','Edit','eraser','Remove a green screen from an image.'],
  ['Meme Generator','Generate','type','Combine an image and caption into a meme.'],
  ['Add Caption','Edit','type','Add a caption to an image.'],
  ['Add Text to Image','Edit','type','Place editable text over an image.'],
  ['Images to PDF','Convert','file','Combine images into a PDF document.'],
  ['PDF to Images','Convert','file','Render PDF pages as separate images.'],
  ['Extract PDF Images','Convert','file','Save images found in a PDF file.'],
  ['GIF Maker','Generate','film','Create an animated GIF from images.'],
  ['GIF Frames','Edit','film','View and extract the frames of a GIF.'],
  ['Webcam Photo Capture','Generate','camera','Capture a photo with your webcam.'],
]

const pdfEntries: Entry[] = [
  ['PDF Merge','Organize','layers','Combine PDF files in a chosen order.'],
  ['PDF Split','Organize','columns','Separate a PDF into smaller documents.'],
  ['PDF Extract','Organize','file','Save selected pages as a new PDF.'],
  ['PDF Delete Pages','Organize','trash','Remove selected pages from a PDF.'],
  ['PDF Reorder','Organize','move','Change the order of pages in a PDF.'],
  ['PDF Rotate','Organize','rotate','Turn pages in a PDF document.'],
  ['PDF Duplicate','Organize','copy','Duplicate selected PDF pages.'],
  ['PDF Reverse','Organize','flip','Reverse the page order of a PDF.'],
  ['PDF Organizer','Organize','layers','Arrange and manage PDF pages in one place.'],
  ['PDF Extract Odd Even','Organize','columns','Save odd or even pages from a PDF.'],
  ['PDF Interleave','Organize','layers','Alternate pages from two PDF files.'],
  ['PDF Delete Blank','Organize','trash','Remove empty pages from a PDF.'],
  ['PDF Editor','Edit','pen','Make changes to a PDF document.'],
  ['PDF Studio','Edit','sliders','Work with PDF pages and document details.'],
  ['PDF Annotate','Edit','pen','Add notes and marks to a PDF.'],
  ['PDF Sign','Edit','pen','Place a signature on a PDF document.'],
  ['PDF Watermark','Edit','stamp','Add a watermark across PDF pages.'],
  ['PDF Page Numbers','Edit','type','Number pages in a PDF.'],
  ['PDF Header Footer','Edit','type','Add repeating header and footer text.'],
  ['PDF Add Date','Edit','calendar','Stamp dates onto PDF pages.'],
  ['PDF Bates Numbering','Edit','type','Add sequential Bates labels to a PDF.'],
  ['PDF Flatten','Edit','layers','Flatten PDF form and annotation layers.'],
  ['PDF Redact','Edit','shield','Cover sensitive PDF content.'],
  ['Images to PDF','Convert','image','Create a PDF from selected images.'],
  ['PDF to Images','Convert','image','Save PDF pages as image files.'],
  ['PDF to JPG','Convert','refresh','Save PDF pages as JPG images.'],
  ['PDF to PNG','Convert','refresh','Save PDF pages as PNG images.'],
  ['PDF to WebP','Convert','refresh','Save PDF pages as WebP images.'],
  ['PDF to Text','Convert','type','Extract readable text from a PDF.'],
  ['Text to PDF','Convert','file','Make a PDF document from plain text.'],
  ['Markdown to PDF','Convert','code','Make a PDF document from Markdown.'],
  ['HTML to PDF','Convert','code','Make a PDF document from HTML.'],
  ['PDF to HTML','Convert','code','Extract PDF text into HTML.'],
  ['DOCX to PDF','Convert','file','Prepare a Word document for PDF export.'],
  ['PPTX to PDF','Convert','file','Prepare a slide deck for PDF export.'],
  ['Extract PDF Images','Convert','image','Extract images embedded in a PDF.'],
  ['PDF Compress','Compress','minimize','Reduce PDF file size for easier sharing.'],
  ['PDF Viewer','Inspect','eye','Read and inspect a PDF in your browser.'],
  ['PDF Screenshot','Inspect','camera','Capture a PDF page as an image.'],
  ['PDF Presentation','Inspect','monitor','Present PDF pages as slides.'],
  ['PDF Inspector','Inspect','info','Review document and page details.'],
  ['PDF Size Analyzer','Inspect','ruler','Measure document and page sizes.'],
  ['PDF Structure','Inspect','layers','Inspect PDF page and document structure.'],
  ['PDF Page Counter','Inspect','type','Count pages in a PDF document.'],
  ['PDF Page Dimensions','Inspect','ruler','Check the width and height of PDF pages.'],
  ['PDF Version','Inspect','info','Check a PDF’s version information.'],
  ['PDF Fonts','Inspect','type','Inspect fonts used in a PDF.'],
  ['PDF Attachments','Inspect','paperclip','Find files attached to a PDF.'],
  ['PDF Color Space','Inspect','palette','Inspect color information in a PDF.'],
  ['PDF Word Counter','Inspect','type','Count words in a PDF document.'],
  ['PDF Compare','Inspect','columns','Compare two PDF documents.'],
  ['PDF Unlock','Security','lock','Open a password protected PDF.'],
  ['PDF Protect','Security','shield','Add password protection to a PDF.'],
  ['PDF Change Password','Security','lock','Update a PDF document password.'],
  ['PDF Restrict','Security','shield','Set PDF usage permissions.'],
  ['PDF Remove Metadata','Security','shield','Remove document metadata before sharing.'],
  ['PDF N-Up Layout','Organize','grid','Arrange several pages on one PDF sheet.'],
  ['PDF Booklet','Organize','grid','Arrange PDF pages for booklet printing.'],
  ['PDF Crop','Organize','crop','Trim PDF page boundaries.'],
  ['PDF Resize','Organize','scan','Change PDF page dimensions.'],
  ['PDF Margins','Organize','square','Adjust margins around PDF pages.'],
]

export const imageSubcategories = ['All','Convert','Edit','Compress','Batch','Metadata','Generate']
export const pdfSubcategories = ['All','Organize','Convert','Edit','Compress','Security','Inspect']
const slug = (name: string) => name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
const featured = new Set(['images:compress','images:resize','images:convert','pdf:merge','pdf:split','pdf:compress'])
const imageSettings: Record<string, Setting[]> = {
  compress: [{ key: 'quality', label: 'Quality', type: 'range', value: 80, min: 1, max: 100, unit: '%' }, { key: 'format', label: 'Output format', type: 'select', value: 'Original', options: ['Original','JPG','PNG','WebP'] }, { key: 'width', label: 'Maximum width', type: 'number', value: 1920, min: 1, unit: 'px' }],
  resize: [{ key: 'width', label: 'Width', type: 'number', value: 1200, min: 1, unit: 'px' }, { key: 'height', label: 'Height', type: 'number', value: 800, min: 1, unit: 'px' }, { key: 'ratio', label: 'Maintain aspect ratio', type: 'checkbox', value: true }, { key: 'format', label: 'Output format', type: 'select', value: 'Original', options: ['Original','JPG','PNG','WebP'] }],
  convert: [{ key: 'format', label: 'Output format', type: 'select', value: 'PNG', options: ['PNG','JPG','WebP','AVIF'] }, { key: 'quality', label: 'Quality', type: 'range', value: 85, min: 1, max: 100, unit: '%' }],
  crop: [{ key: 'x', label: 'Start X', type: 'number', value: 0, min: 0, unit: 'px' }, { key: 'y', label: 'Start Y', type: 'number', value: 0, min: 0, unit: 'px' }, { key: 'width', label: 'Crop width', type: 'number', value: 1, min: 1, unit: 'px' }, { key: 'height', label: 'Crop height', type: 'number', value: 1, min: 1, unit: 'px' }, { key: 'format', label: 'Output format', type: 'select', value: 'Original', options: ['Original','JPG','PNG','WebP'] }],
  rotate: [{ key: 'angle', label: 'Rotation angle', type: 'select', value: '90° clockwise', options: ['90° clockwise','180°','90° counterclockwise'] }, { key: 'format', label: 'Output format', type: 'select', value: 'Original', options: ['Original','JPG','PNG','WebP'] }],
  flip: [{ key: 'direction', label: 'Flip direction', type: 'select', value: 'Horizontal', options: ['Horizontal','Vertical'] }, { key: 'format', label: 'Output format', type: 'select', value: 'Original', options: ['Original','JPG','PNG','WebP'] }],
  'batch-images': [{ key: 'format', label: 'Output format', type: 'select', value: 'Original', options: ['Original','JPG','PNG','WebP'] }, { key: 'quality', label: 'Quality', type: 'range', value: 85, min: 1, max: 100, unit: '%' }, { key: 'width', label: 'Maximum width', type: 'number', value: 1920, min: 1, unit: 'px' }],
  'batch-resize': [{ key: 'width', label: 'Maximum width', type: 'number', value: 1200, min: 1, unit: 'px' }, { key: 'height', label: 'Maximum height', type: 'number', value: 800, min: 1, unit: 'px' }, { key: 'ratio', label: 'Maintain each image’s aspect ratio', type: 'checkbox', value: true }, { key: 'format', label: 'Output format', type: 'select', value: 'Original', options: ['Original','JPG','PNG','WebP'] }],
  'batch-convert': [{ key: 'format', label: 'Output format', type: 'select', value: 'WebP', options: ['JPG','PNG','WebP'] }, { key: 'quality', label: 'Quality', type: 'range', value: 85, min: 1, max: 100, unit: '%' }],
  'batch-compress': [{ key: 'quality', label: 'Quality', type: 'range', value: 80, min: 1, max: 100, unit: '%' }, { key: 'format', label: 'Output format', type: 'select', value: 'Original', options: ['Original','JPG','PNG','WebP'] }, { key: 'width', label: 'Maximum width', type: 'number', value: 1920, min: 1, unit: 'px' }],
  'png-to-jpg': [{ key: 'quality', label: 'JPEG quality', type: 'range', value: 90, min: 1, max: 100, unit: '%' }],
  'jpg-to-webp': [{ key: 'quality', label: 'WebP quality', type: 'range', value: 85, min: 1, max: 100, unit: '%' }],
  'png-to-webp': [{ key: 'quality', label: 'WebP quality', type: 'range', value: 85, min: 1, max: 100, unit: '%' }],
  'webp-to-jpg': [{ key: 'quality', label: 'JPEG quality', type: 'range', value: 90, min: 1, max: 100, unit: '%' }]
}
const pdfSettings: Record<string, Setting[]> = {
  split: [{ key: 'mode', label: 'Split mode', type: 'select', value: 'Page range', options: ['Page range','Every page'] }, { key: 'range', label: 'Page ranges (semicolon separates files)', type: 'text', value: '1' }],
  extract: [{ key: 'range', label: 'Page range (optional)', type: 'text', value: '' }],
  'delete-pages': [{ key: 'range', label: 'Page range (optional)', type: 'text', value: '' }],
  rotate: [{ key: 'angle', label: 'Rotation angle', type: 'select', value: '90° clockwise', options: ['90° clockwise','180°','90° counterclockwise'] }],
  'images-to-pdf': [{ key: 'pageSize', label: 'Page size', type: 'select', value: 'A4', options: ['A4','Letter','Original dimensions'] }],
  'to-jpg': [{ key: 'resolution', label: 'Rendering resolution (DPI)', type: 'select', value: '144', options: ['72','144','216'] }, { key: 'quality', label: 'JPEG quality', type: 'range', value: 90, min: 1, max: 100, unit: '%' }, { key: 'range', label: 'Page range (optional)', type: 'text', value: '' }],
  'to-png': [{ key: 'resolution', label: 'Rendering resolution (DPI)', type: 'select', value: '144', options: ['72','144','216'] }, { key: 'range', label: 'Page range (optional)', type: 'text', value: '' }],
  'to-images': [{ key: 'format', label: 'Output format', type: 'select', value: 'PNG', options: ['PNG','JPG'] }, { key: 'resolution', label: 'Rendering resolution (DPI)', type: 'select', value: '144', options: ['72','144','216'] }, { key: 'range', label: 'Page range (optional)', type: 'text', value: '' }],
  'to-text': [{ key: 'range', label: 'Page range (optional)', type: 'text', value: '' }],
  watermark: [{ key: 'text', label: 'Watermark text', type: 'text', value: 'DRAFT' }]
}
const instructionDetails: Record<string, string> = {
  'images:compress': 'Adjust quality, output format, and maximum width.',
  'images:resize': 'Enter the width and height, then choose whether to keep the aspect ratio.',
  'images:convert': 'Choose an output format and quality level.',
  'pdf:merge': 'Use the arrow controls to arrange the PDF files in order.',
  'pdf:split': 'Choose a split mode and enter a page range if needed.',
  'pdf:compress': 'A lossless rewrite keeps text and vectors; already optimized files may not shrink.',
  'pdf:sign': 'Type a visible signature, choose a page, and click the preview to place it. This is not a cryptographic digital signature.'
}

function makeTools(entries: Entry[], category: Category): Tool[] {
  return entries.map(([name, subcategory, icon, description]) => {
    const toolSlug = slug(name.replace(category === 'images' ? /^Image / : /^PDF /, ''))
    const id = `${category}:${toolSlug}`
    const accepts = category === 'pdf' ? (name === 'Images to PDF' ? 'image/*' : name === 'DOCX to PDF' ? '.docx' : name === 'PPTX to PDF' ? '.pptx' : name === 'Text to PDF' ? '.txt' : name === 'Markdown to PDF' ? '.md' : name === 'HTML to PDF' ? '.html,.htm' : '.pdf') : name.startsWith('PDF to') || name === 'Extract PDF Images' ? '.pdf' : name.startsWith('JPG to') ? '.jpg,.jpeg' : name.startsWith('PNG to') ? '.png' : name.startsWith('WebP to') ? '.webp' : name === 'Remove Metadata' ? '.jpg,.jpeg,.png,.webp' : 'image/*,.svg,.avif'
    return { id, slug: toolSlug, name, description, category, subcategory, icon, acceptedFormats: accepts,
      multipleFiles: /Batch|Combine|Contact Sheet|Sprite Sheet|Stitch|GIF Maker|Images to PDF|Merge|Interleave|Compare/.test(name),
      featured: featured.has(id), relatedTools: [], settings: (category === 'images' ? imageSettings : pdfSettings)[toolSlug] || [],
      instructions: [`Select ${category === 'images' ? 'an image' : 'a file'} from your device.`, instructionDetails[id] || description, imageToolIds.has(id) || pdfToolIds.has(id) ? 'Review the result, then download it to your device.' : 'Processing will be available in a future development phase.'],
      status: imageToolIds.has(id) || pdfToolIds.has(id) ? 'ready' : 'planned' }
  })
}

export const tools = [...makeTools(imageEntries, 'images'), ...makeTools(pdfEntries, 'pdf')]
for (const tool of tools) {
  const sameCategory = tools.filter(item => item.category === tool.category && item.id !== tool.id)
  tool.relatedTools = [...sameCategory.filter(item => item.subcategory === tool.subcategory), ...sameCategory.filter(item => item.subcategory !== tool.subcategory)].slice(0, 3).map(item => item.id)
}
export const toolById = (id: string) => tools.find(tool => tool.id === id)
export const toolBySlug = (category: Category, toolSlug: string) => tools.find(tool => tool.category === category && tool.slug === toolSlug)
export const toolUrl = (tool: Tool) => `/${tool.category}/${tool.slug}`
export const searchTools = (query: string, items = tools) => {
  const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean)
  return items.filter(tool => words.every(word => `${tool.name} ${tool.description} ${tool.category} ${tool.subcategory}`.toLowerCase().includes(word)))
}
