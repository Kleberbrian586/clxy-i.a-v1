import React, { useState, useRef, useEffect } from 'react';
import { Plus, Image, X, Upload, Grid3X3 } from 'lucide-react';

const ClxyIA = () => {
  const [collections, setCollections] = useState([
    { id: 1, name: 'My Collection', images: [] }
  ]);
  const [activeCollection, setActiveCollection] = useState(1);
  const [images, setImages] = useState([]);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [showMentionDropdown, setShowMentionDropdown] = useState(false);
  const [mentionSearch, setMentionSearch] = useState('');
  const [prompt, setPrompt] = useState('');
  const [selectedImages, setSelectedImages] = useState([]);
  const [aspectRatio, setAspectRatio] = useState('1:1');
  const [uploadName, setUploadName] = useState('');
  const [uploadTags, setUploadTags] = useState('');
  const [previewUrl, setPreviewUrl] = useState('');
  const promptRef = useRef(null);
  const fileInputRef = useRef(null);

  const aspectRatios = [
    { label: '1:1', value: '1:1' },
    { label: '4:3', value: '4:3' },
    { label: '3:2', value: '3:2' },
    { label: '16:9', value: '16:9' },
    { label: '21:9', value: '21:9' },
    { label: '2:3', value: '2:3' },
    { label: '5:4', value: '5:4' },
    { label: '4:5', value: '4:5' },
    { label: '9:16', value: '9:16' },
  ];

  // Upload de imagem
  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const newImage = {
          id: Date.now(),
          name: file.name.replace(/\.[^/.]+$/, ''),
          url: event.target.result,
          tags: '',
          collectionId: activeCollection
        };
        setImages([...images, newImage]);
        setShowUploadModal(false);
      };
      reader.readAsDataURL(file);
    }
  };

  // Detectar @ no prompt
  const handlePromptChange = (e) => {
    const text = e.target.value;
    const cursorPos = e.target.selectionStart;
    setPrompt(text);
    setCursorPosition(cursorPos);

    // Detectar @
    const lastAtSymbol = text.lastIndexOf('@', cursorPos - 1);
    if (lastAtSymbol !== -1) {
      const textAfterAt = text.slice(lastAtSymbol + 1, cursorPos);
      if (!textAfterAt.includes(' ')) {
        setMentionSearch(textAfterAt);
        setShowMentionDropdown(true);
        return;
      }
    }
    setShowMentionDropdown(false);
  };

  // Selecionar imagem com @
  const selectMentionImage = (image) => {
    const lastAtSymbol = prompt.lastIndexOf('@', cursorPosition - 1);
    const beforeAt = prompt.slice(0, lastAtSymbol);
    const afterCursor = prompt.slice(cursorPosition);
    const newPrompt = `${beforeAt}@${image.name} ${afterCursor}`;
    setPrompt(newPrompt);
    setShowMentionDropdown(false);

    if (!selectedImages.find(img => img.id === image.id)) {
      setSelectedImages([...selectedImages, image]);
    }
  };

  // Remover imagem selecionada
  const removeSelectedImage = (imageId) => {
    setSelectedImages(selectedImages.filter(img => img.id !== imageId));
    // Remove @ mention do prompt
    const imageName = images.find(img => img.id === imageId)?.name;
    if (imageName) {
      setPrompt(prompt.replace(`@${imageName}`, '').trim());
    }
  };

  // Filtrar imagens para @ mention
  const filteredImages = images.filter(img => 
    img.name.toLowerCase().includes(mentionSearch.toLowerCase()) ||
    img.tags.toLowerCase().includes(mentionSearch.toLowerCase())
  );

  // Escutar mensagens da extensão
  useEffect(() => {
    const handleMessage = (event) => {
      if (event.data.type === 'IMAGE_FROM_EXTENSION') {
        const newImage = {
          id: Date.now(),
          name: event.data.name || 'Clxy IA Generated',
          url: event.data.imageUrl,
          tags: event.data.prompt || '',
          collectionId: activeCollection
        };
        setImages([...images, newImage]);
      }
    };

    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [images, activeCollection]);

  const currentImages = images.filter(img => img.collectionId === activeCollection);

  return (
    <div className="h-screen bg-black text-white flex">
      {/* Sidebar */}
      <div className="w-64 bg-zinc-900 border-r border-zinc-800 flex flex-col">
        <div className="p-4 border-b border-zinc-800">
          <h1 className="text-xl font-bold flex items-center gap-2">
            <div className="w-8 h-8 bg-blue-500 rounded flex items-center justify-center text-white font-bold">
              C
            </div>
            Clxy IA
          </h1>
        </div>

        <div className="p-4">
          <button
            onClick={() => {
              const newCollection = {
                id: Date.now(),
                name: `Collection ${collections.length + 1}`,
                images: []
              };
              setCollections([...collections, newCollection]);
            }}
            className="w-full bg-zinc-800 hover:bg-zinc-700 px-4 py-2 rounded flex items-center gap-2 justify-center"
          >
            <Plus size={16} />
            New Collection
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-2">
          {collections.map(col => (
            <button
              key={col.id}
              onClick={() => setActiveCollection(col.id)}
              className={`w-full text-left px-3 py-2 rounded mb-1 flex items-center gap-2 ${
                activeCollection === col.id ? 'bg-zinc-800' : 'hover:bg-zinc-800'
              }`}
            >
              <Grid3x3 size={16} />
              {col.name}
            </button>
          ))}
        </div>

        <div className="p-4 border-t border-zinc-800">
          <div className="text-xs text-zinc-500">
            Extension Status: <span className="text-green-500">●</span> Ready
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col">
        {/* Canvas Area */}
        <div className="flex-1 p-8 overflow-y-auto">
          {currentImages.length === 0 ? (
            <div className="h-full flex items-center justify-center">
              <div className="text-center">
                <ImageIcon size={64} className="mx-auto mb-4 text-zinc-600" />
                <h2 className="text-xl mb-2">No images yet</h2>
                <p className="text-zinc-500 mb-4">Upload images or generate with AI</p>
                <button
                  onClick={() => setShowUploadModal(true)}
                  className="bg-blue-600 hover:bg-blue-700 px-6 py-2 rounded"
                >
                  Upload Image
                </button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-3 gap-4">
              {currentImages.map(img => (
                <div key={img.id} className="relative group">
                  <img 
                    src={img.url} 
                    alt={img.name}
                    className="w-full h-64 object-cover rounded border border-zinc-800"
                  />
                  <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-60 transition-all rounded flex items-end p-3">
                    <div className="text-sm opacity-0 group-hover:opacity-100 transition-all">
                      <div className="font-semibold">{img.name}</div>
                      {img.tags && <div className="text-xs text-zinc-400">{img.tags}</div>}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Bottom Control Bar */}
        <div className="border-t border-zinc-800 bg-zinc-900 p-4">
          {/* Selected Images Preview */}
          {selectedImages.length > 0 && (
            <div className="flex gap-2 mb-3 overflow-x-auto">
              {selectedImages.map(img => (
                <div key={img.id} className="relative flex-shrink-0">
                  <img src={img.url} alt={img.name} className="w-16 h-16 object-cover rounded" />
                  <button
                    onClick={() => removeSelectedImage(img.id)}
                    className="absolute -top-2 -right-2 bg-red-600 rounded-full p-1"
                  >
                    <X size={12} />
                  </button>
                  <div className="text-xs mt-1 text-center truncate w-16">@{img.name}</div>
                </div>
              ))}
            </div>
          )}

          {/* Aspect Ratio Selector */}
          <div className="flex gap-2 mb-3 overflow-x-auto pb-2">
            {aspectRatios.map(ratio => (
              <button
                key={ratio.value}
                onClick={() => setAspectRatio(ratio.value)}
                className={`px-3 py-1.5 rounded text-sm whitespace-nowrap ${
                  aspectRatio === ratio.value 
                    ? 'bg-white text-black' 
                    : 'bg-zinc-800 hover:bg-zinc-700'
                }`}
              >
                {ratio.label}
              </button>
            ))}
          </div>

          {/* Prompt Input with @ Mention */}
          <div className="relative">
            <div className="flex gap-2">
              <button
                onClick={() => setShowUploadModal(true)}
                className="bg-zinc-800 hover:bg-zinc-700 px-4 py-2 rounded flex items-center gap-2"
              >
                <Plus size={16} />
                Add Images
              </button>

              <div className="flex-1 relative">
                <input
                  ref={promptRef}
                  type="text"
                  value={prompt}
                  onChange={handlePromptChange}
                  placeholder="Type @ to reference images or describe what you want..."
                  className="w-full bg-zinc-800 px-4 py-2 rounded outline-none"
                />

                {/* @ Mention Dropdown */}
                {showMentionDropdown && (
                  <div className="absolute bottom-full mb-2 w-full bg-zinc-800 border border-zinc-700 rounded shadow-lg max-h-64 overflow-y-auto">
                    {filteredImages.length === 0 ? (
                      <div className="p-4 text-center text-zinc-500">No images found</div>
                    ) : (
                      filteredImages.map(img => (
                        <button
                          key={img.id}
                          onClick={() => selectMentionImage(img)}
                          className="w-full p-2 hover:bg-zinc-700 flex items-center gap-3 text-left"
                        >
                          <img src={img.url} alt={img.name} className="w-12 h-12 object-cover rounded" />
                          <div className="flex-1">
                            <div className="font-medium">@{img.name}</div>
                            {img.tags && <div className="text-xs text-zinc-400">{img.tags}</div>}
                          </div>
                        </button>
                      ))
                    )}
                  </div>
                )}
              </div>

              <button className="bg-blue-600 hover:bg-blue-700 px-8 py-2 rounded font-medium">
                Generate
              </button>
            </div>
          </div>

          <div className="text-xs text-zinc-500 mt-2 text-center">
            Aspect Ratio: {aspectRatio} • Type @ to reference images • Extension captures from Clxy IA automatically
          </div>
        </div>
      </div>

      {/* Upload Modal */}
      {showUploadModal && (
        <div className="fixed inset-0 bg-black bg-opacity-80 flex items-center justify-center z-50">
          <div className="bg-zinc-900 rounded-lg p-6 max-w-md w-full">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-bold">Upload Image</h3>
              <button onClick={() => setShowUploadModal(false)}>
                <X size={24} />
              </button>
            </div>

            <label className="block border-2 border-dashed border-zinc-700 rounded-lg p-8 text-center cursor-pointer hover:border-zinc-600">
              <Upload size={48} className="mx-auto mb-2 text-zinc-600" />
              <div className="text-sm text-zinc-400">Click to upload or drag and drop</div>
              <input
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                className="hidden"
              />
            </label>

            <div className="mt-4 text-xs text-zinc-500">
              Images will be saved to current collection with custom name
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ClxyIA;