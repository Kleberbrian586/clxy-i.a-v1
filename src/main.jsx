import React, { useState, useRef, useEffect } from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';

const ClxyIA = () => {
  const [collections, setCollections] = useState([{ id: 1, name: 'My Collection', images: [] }]);
  const [activeCollection, setActiveCollection] = useState(1);
  const [images, setImages] = useState([]);
  const [generatedImages, setGeneratedImages] = useState([]);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [showMentionDropdown, setShowMentionDropdown] = useState(false);
  const [showAspectRatioMenu, setShowAspectRatioMenu] = useState(false);
  const [mentionSearch, setMentionSearch] = useState('');
  const [selectedDropdownIndex, setSelectedDropdownIndex] = useState(0);
  const [prompt, setPrompt] = useState('');
  const [selectedImages, setSelectedImages] = useState([]);
  const [hoveredImageId, setHoveredImageId] = useState(null);
  const [aspectRatio, setAspectRatio] = useState('16:9');
  const [uploadName, setUploadName] = useState('');
  const [uploadTags, setUploadTags] = useState('');
  const [previewUrl, setPreviewUrl] = useState('');
  const [currentView, setCurrentView] = useState('home');
  const [isGenerating, setIsGenerating] = useState(false);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [isGenerateClicked, setIsGenerateClicked] = useState(false);
  const [showHomeAnimation, setShowHomeAnimation] = useState(true);
  const promptRef = useRef(null);
  const fileInputRef = useRef(null);

  const aspectRatios = [
    { label: '16:9', value: '16:9' },
    { label: '1:1', value: '1:1' },
    { label: '4:3', value: '4:3' },
    { label: '9:16', value: '9:16' },
  ];

  const handleGenerate = () => {
    if (!prompt.trim()) {
      alert('Please enter a prompt');
      return;
    }
    
    setIsGenerateClicked(true);
    setShowHomeAnimation(false);
    
    setTimeout(() => {
      setIsGenerating(true);
      setCurrentView('results');
      setIsGenerateClicked(false);

      setTimeout(() => {
        const mockImages = [
          'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800',
          'https://images.unsplash.com/photo-1472214103451-9374bd1c798e?w=800',
          'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=800',
          'https://images.unsplash.com/photo-1501594907352-04cda38ebc29?w=800'
        ];

        const newGenerated = mockImages.map((url, idx) => ({
          id: Date.now() + idx,
          url: url,
          prompt: prompt,
          aspectRatio: aspectRatio,
          timestamp: new Date().toISOString()
        }));

        setGeneratedImages(newGenerated);
        setIsGenerating(false);
      }, 2000);
    }, 600);
  };

  const handleFileSelect = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setPreviewUrl(event.target.result);
        setUploadName(file.name.replace(/\.[^/.]+$/, ''));
      };
      reader.readAsDataURL(file);
    }
  };

  const saveImage = () => {
    if (!previewUrl || !uploadName.trim()) {
      alert('Please select an image and enter a name');
      return;
    }

    const newImage = {
      id: Date.now(),
      name: uploadName.trim(),
      url: previewUrl,
      tags: uploadTags.trim(),
      collectionId: activeCollection,
      timestamp: new Date().toISOString()
    };

    setImages([...images, newImage]);
    setShowUploadModal(false);
    setPreviewUrl('');
    setUploadName('');
    setUploadTags('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handlePromptChange = (e) => {
    const text = e.target.value;
    const cursorPos = e.target.selectionStart || 0;
    setPrompt(text);

    const textBeforeCursor = text.slice(0, cursorPos);
    const lastAtIndex = textBeforeCursor.lastIndexOf('@');

    if (lastAtIndex !== -1) {
      const textAfterAt = textBeforeCursor.slice(lastAtIndex + 1);
      if (!textAfterAt.includes(' ') && textAfterAt.length >= 0) {
        setMentionSearch(textAfterAt.toLowerCase());
        setShowMentionDropdown(true);
        setSelectedDropdownIndex(0); // Reset para primeira opção
        return;
      }
    }
    setShowMentionDropdown(false);
    setSelectedDropdownIndex(0);
  };

  const handleKeyDown = (e) => {
    if (!showMentionDropdown || filteredImages.length === 0) return;

    switch(e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setSelectedDropdownIndex(prev => {
          const newIndex = prev < filteredImages.length - 1 ? prev + 1 : 0;
          // Scroll para o elemento selecionado
          setTimeout(() => {
            const element = document.querySelector(`[data-dropdown-index="${newIndex}"]`);
            if (element) {
              element.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
            }
          }, 0);
          return newIndex;
        });
        break;
      
      case 'ArrowUp':
        e.preventDefault();
        setSelectedDropdownIndex(prev => {
          const newIndex = prev > 0 ? prev - 1 : filteredImages.length - 1;
          // Scroll para o elemento selecionado
          setTimeout(() => {
            const element = document.querySelector(`[data-dropdown-index="${newIndex}"]`);
            if (element) {
              element.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
            }
          }, 0);
          return newIndex;
        });
        break;
      
      case 'Enter':
      case ' ':
        if (e.key === 'Enter' || (e.key === ' ' && mentionSearch.length > 0)) {
          e.preventDefault();
          const selectedImage = filteredImages[selectedDropdownIndex];
          if (selectedImage) {
            selectMentionImage(selectedImage);
          }
        }
        break;
      
      case 'Escape':
        e.preventDefault();
        setShowMentionDropdown(false);
        setMentionSearch('');
        setSelectedDropdownIndex(0);
        break;
      
      default:
        break;
    }
  };

  const selectMentionImage = (image) => {
    console.log('Selecionando imagem:', image.name);
    
    // Remove o @ do texto
    const cursorPos = promptRef.current?.selectionStart || prompt.length;
    const textBeforeCursor = prompt.slice(0, cursorPos);
    const lastAtIndex = textBeforeCursor.lastIndexOf('@');

    if (lastAtIndex !== -1) {
      const beforeAt = prompt.slice(0, lastAtIndex);
      const afterCursor = prompt.slice(cursorPos);
      const newPrompt = `${beforeAt}${afterCursor}`.trim();
      setPrompt(newPrompt);
    }

    // Adiciona a imagem se não estiver já selecionada
    if (!selectedImages.find(img => img.id === image.id)) {
      setSelectedImages([...selectedImages, image]);
      console.log('Imagem adicionada aos selecionados');
    } else {
      console.log('Imagem já estava selecionada');
    }

    // Fecha o dropdown com animação
    const dropdown = document.querySelector('.mention-dropdown');
    if (dropdown) {
      dropdown.classList.add('closing');
      setTimeout(() => {
        setShowMentionDropdown(false);
        setMentionSearch('');
        setSelectedDropdownIndex(0);
      }, 300);
    } else {
      setShowMentionDropdown(false);
      setMentionSearch('');
      setSelectedDropdownIndex(0);
    }
    
    // Retorna o foco para o textarea
    setTimeout(() => promptRef.current?.focus(), 100);
  };

  const removeSelectedImage = (imageId) => {
    setSelectedImages(selectedImages.filter(img => img.id !== imageId));
  };

  const filteredImages = images
    .filter(img =>
      img.name.toLowerCase().includes(mentionSearch) ||
      img.tags.toLowerCase().includes(mentionSearch)
    )
    .sort((a, b) => b.timestamp.localeCompare(a.timestamp)) // Mais recentes primeiro
    .slice(0, 5); // Limitar a 5 imagens

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (showMentionDropdown && !e.target.closest('.mention-container')) {
        setShowMentionDropdown(false);
      }
      if (showAspectRatioMenu && !e.target.closest('.aspect-ratio-container')) {
        setShowAspectRatioMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [showMentionDropdown, showAspectRatioMenu]);

  useEffect(() => {
    const handleMessage = (event) => {
      if (event.data?.type === 'IMAGE_FROM_EXTENSION') {
        const newImage = {
          id: Date.now(),
          name: event.data.name || `Generated-${Date.now()}`,
          url: event.data.imageUrl,
          tags: event.data.prompt || '',
          collectionId: activeCollection,
          timestamp: new Date().toISOString()
        };
        setImages(prev => [...prev, newImage]);
      }
    };

    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [activeCollection]);

  const styles = {
    container: {
      height: '100vh',
      backgroundColor: '#000',
      color: '#fff',
      display: 'flex',
      flexDirection: 'column',
      overflow: 'hidden'
    },
    topNav: {
      borderBottom: '1px solid #27272a',
      backgroundColor: '#000'
    },
    topNavInner: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '12px 24px'
    },
    logo: {
      width: '32px',
      height: '32px',
      backgroundColor: '#fff',
      borderRadius: '4px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center'
    },
    logoInner: {
      width: '16px',
      height: '16px',
      backgroundColor: '#000'
    },
    navButtons: {
      display: 'flex',
      alignItems: 'center',
      gap: '4px',
      backgroundColor: '#18181b',
      borderRadius: '8px',
      padding: '4px'
    },
    navButton: (isActive) => ({
      padding: '8px',
      borderRadius: '4px',
      border: 'none',
      cursor: 'pointer',
      backgroundColor: isActive ? '#fff' : 'transparent',
      color: isActive ? '#000' : '#fff'
    }),
    mainContent: {
      flex: 1,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center'
    },
    promptBox: {
      backgroundColor: '#18181b',
      borderRadius: '16px',
      padding: '24px',
      border: '1px solid #27272a'
    },
    textarea: {
      width: '100%',
      backgroundColor: 'transparent',
      padding: '12px 16px',
      border: 'none',
      outline: 'none',
      resize: 'none',
      color: '#d1d5db',
      fontSize: '16px'
    },
    button: {
      backgroundColor: '#27272a',
      color: '#fff',
      border: 'none',
      padding: '8px 16px',
      borderRadius: '8px',
      cursor: 'pointer'
    },
    generateButton: (disabled) => ({
      display: 'flex',
      alignItems: 'center',
      gap: '8px',
      padding: '12px 24px',
      backgroundColor: disabled ? '#6b7280' : '#fff',
      color: disabled ? '#ccc' : '#000',
      border: 'none',
      borderRadius: '8px',
      fontWeight: '500',
      cursor: disabled ? 'not-allowed' : 'pointer'
    }),
    sidebar: {
      width: '320px',
      backgroundColor: '#0c0c0c',
      borderRight: '1px solid #27272a',
      padding: '16px',
      display: 'flex',
      flexDirection: 'column'
    },
    resultsGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(2, 1fr)',
      gap: '16px',
      maxWidth: '1152px',
      margin: '0 auto'
    },
    modal: {
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(0, 0, 0, 0.9)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 50,
      padding: '16px'
    },
    modalContent: {
      backgroundColor: '#18181b',
      borderRadius: '12px',
      padding: '24px',
      maxWidth: '448px',
      width: '100%'
    }
  };

  return (
    <div style={styles.container}>
      {/* Top Navigation */}
      <div style={styles.topNav}>
        <div style={styles.topNavInner}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <button
                onClick={() => {
                  if (currentView === 'results') {
                    setIsTransitioning(true);
                    setTimeout(() => {
                      setCurrentView('home');
                      setPrompt('');
                      setSelectedImages([]);
                      setGeneratedImages([]);
                      setIsGenerating(false);
                      setIsTransitioning(false);
                      setTimeout(() => setShowHomeAnimation(true), 50);
                    }, 300);
                  }
                }}
                style={{
                  background: 'none',
                  border: 'none',
                  padding: 0,
                  cursor: 'pointer',
                  transition: 'transform 0.2s ease'
                }}
                onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.05)'}
                onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
              >
                <div style={styles.logo}>
                  <div style={styles.logoInner}></div>
                </div>
              </button>
            </div>
            <div style={styles.navButtons}>
              <button onClick={() => setCurrentView('home')} style={styles.navButton(currentView === 'home')}>
                🏠
              </button>
              <button style={styles.navButton(false)}>🖼️</button>
              <button style={styles.navButton(false)}>🎥</button>
              <button style={styles.navButton(false)}>✨</button>
              <button style={styles.navButton(false)}>✏️</button>
              <button style={styles.navButton(false)}>📝</button>
              <button style={styles.navButton(false)}>⬜</button>
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <button style={{ background: 'none', border: 'none', color: '#fff', cursor: 'pointer', fontSize: '14px' }}>
              Pricing
            </button>
            <button style={{ background: 'none', border: 'none', color: '#fff', cursor: 'pointer', fontSize: '14px' }}>
              Log In
            </button>
            <button style={{ backgroundColor: '#3b82f6', color: '#fff', border: 'none', padding: '8px 16px', borderRadius: '8px', fontSize: '14px', fontWeight: '500', cursor: 'pointer' }}>
              Sign Up
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      {currentView === 'home' ? (
        /* HOME VIEW - Centered */
        <div style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '0 16px',
          position: 'relative',
          overflow: 'hidden'
        }}>
          
          {/* Título */}
          <h1 style={{
            fontSize: '36px',
            fontWeight: 'bold',
            textAlign: 'center',
            width: '100%',
            maxWidth: '800px',
            marginBottom: '32px',
            opacity: showMentionDropdown ? 0 : (isGenerateClicked ? 0 : 1),
            transform: showMentionDropdown ? 'translateY(-20px)' : (isGenerateClicked ? 'translateY(80px)' : 'translateY(0)'),
            transition: 'all 0.3s ease-out',
            pointerEvents: 'none',
            animation: showHomeAnimation ? 'fadeInDown 0.5s ease-out' : 'none'
          }}>
            What do you want to create today?
          </h1>

          {/* Caixa de prompt - centralizada */}
          <div style={{ 
            width: '672px',
            maxWidth: '100%',
            position: 'relative',
            animation: showHomeAnimation ? 'slideUpFromBottom 0.5s ease-out' : 'none',
            opacity: isGenerateClicked ? 0 : 1,
            transform: isGenerateClicked ? 'translate3d(0, 100px, 0)' : 'translate3d(0, 0, 0)',
            transition: isGenerateClicked ? 'all 0.3s ease-out' : 'none',
            backfaceVisibility: 'hidden'
          }}>

            {/* @ Mention Dropdown - ACIMA da caixa cinza */}
            {showMentionDropdown && (
              <div style={{
                position: 'absolute',
                bottom: '100%',
                left: '0',
                right: '0',
                marginBottom: '16px',
                backgroundColor: '#1e293b',
                border: '2px solid #3b82f6',
                borderRadius: '16px',
                boxShadow: '0 8px 24px rgba(59, 130, 246, 0.4), 0 0 40px rgba(59, 130, 246, 0.2)',
                maxHeight: '320px',
                overflowY: 'auto',
                zIndex: 100,
                animation: 'slideDown 0.3s ease-out',
                opacity: 1,
                transition: 'all 0.3s ease-out'
              }}
              className="mention-dropdown"
              >
                {/* Header */}
                <div style={{
                  padding: '12px 16px',
                  borderBottom: '1px solid #334155',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center'
                }}>
                  <div style={{
                    fontSize: '13px',
                    fontWeight: '600',
                    color: '#94a3b8',
                    textTransform: 'uppercase',
                    letterSpacing: '0.5px'
                  }}>
                    {mentionSearch ? `Searching: "${mentionSearch}"` : 'Recent Images'}
                  </div>
                  <div style={{
                    display: 'flex',
                    gap: '6px',
                    fontSize: '11px',
                    color: '#64748b'
                  }}>
                    <span style={{
                      backgroundColor: '#1e293b',
                      padding: '2px 6px',
                      borderRadius: '4px',
                      border: '1px solid #334155'
                    }}>↑↓</span>
                    <span style={{
                      backgroundColor: '#1e293b',
                      padding: '2px 6px',
                      borderRadius: '4px',
                      border: '1px solid #334155'
                    }}>Enter</span>
                    <span style={{
                      backgroundColor: '#1e293b',
                      padding: '2px 6px',
                      borderRadius: '4px',
                      border: '1px solid #334155'
                    }}>Esc</span>
                  </div>
                </div>

                {/* Images List */}
                {filteredImages.length === 0 ? (
                  <div style={{
                    padding: '32px 16px',
                    textAlign: 'center',
                    color: '#64748b',
                    fontSize: '14px'
                  }}>
                    {images.length === 0 ? (
                      <>
                        <div style={{ fontSize: '32px', marginBottom: '8px' }}>📷</div>
                        <div style={{ marginBottom: '4px' }}>No images uploaded yet</div>
                        <div style={{ fontSize: '12px', color: '#475569' }}>Upload an image first to use @ mentions</div>
                      </>
                    ) : (
                      'No images found'
                    )}
                  </div>
                ) : (
                  <div style={{ padding: '8px' }}>
                    {filteredImages.map((img, index) => (
                      <button
                        key={img.id}
                        data-dropdown-index={index}
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          console.log('Click no botão da imagem:', img.name);
                          selectMentionImage(img);
                        }}
                        type="button"
                        style={{
                          width: '100%',
                          padding: '12px',
                          border: selectedDropdownIndex === index ? '2px solid #3b82f6' : '2px solid transparent',
                          backgroundColor: selectedDropdownIndex === index ? '#334155' : 'transparent',
                          color: '#fff',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '14px',
                          textAlign: 'left',
                          transition: 'all 0.2s ease',
                          borderRadius: '12px',
                          marginBottom: '4px',
                          animation: `fadeIn 0.3s ease-out ${index * 0.05}s both`,
                          transform: selectedDropdownIndex === index ? 'translateX(4px) scale(1.02)' : 'translateX(0)',
                          boxShadow: selectedDropdownIndex === index ? '0 4px 12px rgba(59, 130, 246, 0.3)' : 'none'
                        }}
                        onMouseEnter={(e) => {
                          setSelectedDropdownIndex(index);
                          e.currentTarget.style.backgroundColor = '#334155';
                          e.currentTarget.style.transform = 'translateX(4px) scale(1.02)';
                        }}
                        onMouseLeave={(e) => {
                          if (selectedDropdownIndex !== index) {
                            e.currentTarget.style.backgroundColor = 'transparent';
                            e.currentTarget.style.transform = 'translateX(0)';
                          }
                        }}
                      >
                        {/* Image with number badge */}
                        <div style={{ position: 'relative', flexShrink: 0 }}>
                          <img
                            src={img.url}
                            alt={img.name}
                            style={{
                              width: '52px',
                              height: '52px',
                              objectFit: 'cover',
                              borderRadius: '10px',
                              border: '2px solid #3b82f6'
                            }}
                          />
                          <div style={{
                            position: 'absolute',
                            top: '-6px',
                            right: '-6px',
                            backgroundColor: selectedDropdownIndex === index ? '#10b981' : '#3b82f6',
                            color: '#fff',
                            width: '20px',
                            height: '20px',
                            borderRadius: '50%',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: '11px',
                            fontWeight: 'bold',
                            border: '2px solid #1e293b',
                            transition: 'all 0.2s ease',
                            transform: selectedDropdownIndex === index ? 'scale(1.15)' : 'scale(1)',
                            boxShadow: selectedDropdownIndex === index ? '0 0 12px rgba(16, 185, 129, 0.6)' : 'none'
                          }}>
                            {index + 1}
                          </div>
                        </div>

                        {/* Text content */}
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{
                            fontWeight: '600',
                            fontSize: '15px',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap',
                            color: '#f1f5f9',
                            marginBottom: '2px'
                          }}>
                            @{img.name}
                          </div>
                          {img.tags && (
                            <div style={{
                              fontSize: '13px',
                              color: '#94a3b8',
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                              whiteSpace: 'nowrap'
                            }}>
                              {img.tags}
                            </div>
                          )}
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}

            <div style={styles.promptBox}>
              {/* Selected Images Preview - Design elegante e profissional */}
              {selectedImages.length > 0 && (
                <div style={{ 
                  display: 'flex', 
                  gap: '10px', 
                  marginBottom: '12px', 
                  flexWrap: 'wrap',
                  animation: 'fadeIn 0.3s ease-out'
                }}>
                  {selectedImages.map((img, index) => {
                    const isHovered = hoveredImageId === img.id;
                    
                    return (
                      <div 
                        key={img.id} 
                        style={{ 
                          position: 'relative', 
                          flexShrink: 0,
                          animation: `fadeIn 0.3s ease-out ${index * 0.1}s both`
                        }}
                        onMouseEnter={() => setHoveredImageId(img.id)}
                        onMouseLeave={() => setHoveredImageId(null)}
                      >
                        <div style={{
                          position: 'relative',
                          width: '64px',
                          height: '64px',
                          borderRadius: '8px',
                          overflow: 'hidden',
                          border: '2px solid #3b82f6',
                          boxShadow: isHovered ? '0 6px 16px rgba(59, 130, 246, 0.5)' : '0 4px 12px rgba(59, 130, 246, 0.3)',
                          transition: 'all 0.2s ease',
                          transform: isHovered ? 'scale(1.05)' : 'scale(1)'
                        }}
                        >
                          <img 
                            src={img.url} 
                            alt={img.name} 
                            style={{ 
                              width: '100%', 
                              height: '100%', 
                              objectFit: 'cover',
                              pointerEvents: 'none'
                            }} 
                          />
                          
                          {/* Botão X minimalista - só aparece no hover */}
                          <button
                            onClick={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                              removeSelectedImage(img.id);
                            }}
                            style={{ 
                              position: 'absolute', 
                              top: '4px', 
                              right: '4px', 
                              backgroundColor: 'rgba(0, 0, 0, 0.2)', 
                              color: '#fff', 
                              border: 'none', 
                              borderRadius: '50%', 
                              width: '20px', 
                              height: '20px', 
                              cursor: 'pointer', 
                              fontSize: '12px',
                              fontWeight: '600',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              transition: 'all 0.2s ease',
                              backdropFilter: 'blur(8px)',
                              WebkitBackdropFilter: 'blur(8px)',
                              padding: 0,
                              lineHeight: 1,
                              zIndex: 10,
                              opacity: isHovered ? 1 : 0,
                              transform: isHovered ? 'scale(1)' : 'scale(0.8)',
                              pointerEvents: isHovered ? 'auto' : 'none'
                            }}
                            onMouseEnter={(e) => {
                              e.currentTarget.style.backgroundColor = 'rgba(0, 0, 0, 0.4)';
                              e.currentTarget.style.transform = 'scale(1.1)';
                            }}
                            onMouseLeave={(e) => {
                              e.currentTarget.style.backgroundColor = 'rgba(0, 0, 0, 0.2)';
                              e.currentTarget.style.transform = 'scale(1)';
                            }}
                          >
                            ✕
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Prompt Input */}
              <div style={{ position: 'relative', marginBottom: '16px' }} className="mention-container">
                <textarea
                  ref={promptRef}
                  value={prompt}
                  onChange={handlePromptChange}
                  onKeyDown={handleKeyDown}
                  placeholder="Describe an image or change the generation type"
                  rows={3}
                  style={styles.textarea}
                />
              </div>

              {/* Controls */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <button onClick={() => setShowUploadModal(true)} style={styles.button}>
                    🖼️ Image
                  </button>
                  <div style={{ position: 'relative' }} className="aspect-ratio-container">
                    <button 
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        setShowAspectRatioMenu(!showAspectRatioMenu);
                      }} 
                      style={{ ...styles.button, display: 'flex', alignItems: 'center', gap: '8px' }}
                    >
                      ⬜ {aspectRatio}
                    </button>
                    {/* Aspect Ratio Dropdown */}
                    {showAspectRatioMenu && (
                      <div style={{
                        position: 'absolute',
                        bottom: '100%',
                        left: 0,
                        marginBottom: '8px',
                        backgroundColor: '#27272a',
                        border: '1px solid #374151',
                        borderRadius: '8px',
                        padding: '8px',
                        display: 'flex',
                        gap: '8px',
                        zIndex: 100
                      }}>
                        {aspectRatios.map(ratio => (
                          <button
                            key={ratio.value}
                            onClick={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                              console.log('Selecionando aspect ratio:', ratio.value);
                              setAspectRatio(ratio.value);
                              setShowAspectRatioMenu(false);
                            }}
                            type="button"
                            style={{
                              padding: '8px 16px',
                              borderRadius: '8px',
                              fontSize: '14px',
                              border: 'none',
                              cursor: 'pointer',
                              backgroundColor: aspectRatio === ratio.value ? '#3b82f6' : '#18181b',
                              color: '#fff',
                              transition: 'all 0.2s ease'
                            }}
                            onMouseEnter={(e) => {
                              if (aspectRatio !== ratio.value) {
                                e.currentTarget.style.backgroundColor = '#27272a';
                              }
                            }}
                            onMouseLeave={(e) => {
                              if (aspectRatio !== ratio.value) {
                                e.currentTarget.style.backgroundColor = '#18181b';
                              }
                            }}
                          >
                            {ratio.label}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                  <button style={styles.button}>📐</button>
                  <button style={styles.button}>✨</button>
                </div>
                <button onClick={handleGenerate} disabled={!prompt.trim()} style={{
                  ...styles.generateButton(!prompt.trim()),
                  transform: isGenerateClicked ? 'scale(0.95) translateY(4px)' : 'scale(1) translateY(0)',
                  transition: 'all 0.2s cubic-bezier(0.34, 1.56, 0.64, 1)'
                }}>
                  ➕ Generate
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* RESULTS VIEW - Top aligned with fixed prompt at bottom */
        <div style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          padding: '48px 16px 140px',
          overflow: 'auto',
          position: 'relative'
        }}>
          
          {/* Grid de imagens geradas */}
          <div style={{
            width: '100%',
            maxWidth: '1200px',
            margin: '0 auto',
            opacity: isGenerating ? 0.5 : 1,
            transition: 'opacity 0.3s ease'
          }}>
            {isGenerating ? (
              <div style={{ 
                height: '400px', 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'center',
                animation: 'fadeIn 0.5s ease-out'
              }}>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ 
                    width: '64px', 
                    height: '64px', 
                    border: '4px solid #3b82f6', 
                    borderTop: '4px solid transparent', 
                    borderRadius: '50%', 
                    animation: 'spin 1s linear infinite', 
                    margin: '0 auto 16px' 
                  }}></div>
                  <div style={{ 
                    fontSize: '18px', 
                    color: '#9ca3af',
                    animation: 'pulse 2s ease-in-out infinite'
                  }}>Generating images...</div>
                </div>
              </div>
            ) : (
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(2, 1fr)',
                gap: '16px'
              }}>
                {generatedImages.map((img, idx) => (
                  <div 
                    key={img.id} 
                    style={{ 
                      position: 'relative', 
                      cursor: 'pointer',
                      animation: `fadeInUp 0.6s ease-out ${idx * 0.1}s both`
                    }}
                  >
                    <div style={{ 
                      aspectRatio: '16/9', 
                      overflow: 'hidden', 
                      borderRadius: '12px', 
                      border: '1px solid #27272a', 
                      backgroundColor: '#18181b',
                      transition: 'all 0.3s ease'
                    }}>
                      <img
                        src={img.url}
                        alt={`Generated ${idx + 1}`}
                        style={{ 
                          width: '100%', 
                          height: '100%', 
                          objectFit: 'cover', 
                          transition: 'transform 0.3s ease'
                        }}
                        onMouseEnter={(e) => {
                          e.target.style.transform = 'scale(1.05)';
                          e.target.parentElement.style.transform = 'translateY(-4px)';
                          e.target.parentElement.style.boxShadow = '0 8px 24px rgba(59, 130, 246, 0.4)';
                        }}
                        onMouseLeave={(e) => {
                          e.target.style.transform = 'scale(1)';
                          e.target.parentElement.style.transform = 'translateY(0)';
                          e.target.parentElement.style.boxShadow = 'none';
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Caixa de prompt - fixada no bottom */}
          <div style={{ 
            width: '100%', 
            maxWidth: '672px',
            position: 'fixed',
            bottom: '32px',
            left: '50%',
            transform: 'translateX(-50%)',
            zIndex: 50
          }}>

            {/* @ Mention Dropdown - ACIMA da caixa cinza */}
            {showMentionDropdown && (
              <div style={{
                position: 'absolute',
                bottom: '100%',
                left: '0',
                right: '0',
                marginBottom: '16px',
                backgroundColor: '#1e293b',
                border: '2px solid #3b82f6',
                borderRadius: '16px',
                boxShadow: '0 8px 24px rgba(59, 130, 246, 0.4), 0 0 40px rgba(59, 130, 246, 0.2)',
                maxHeight: '320px',
                overflowY: 'auto',
                zIndex: 100,
                animation: 'slideDown 0.3s ease-out',
                opacity: 1,
                transition: 'all 0.3s ease-out'
              }}
              className="mention-dropdown"
              >
                {/* Header */}
                <div style={{
                  padding: '12px 16px',
                  borderBottom: '1px solid #334155',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center'
                }}>
                  <div style={{
                    fontSize: '13px',
                    fontWeight: '600',
                    color: '#94a3b8',
                    textTransform: 'uppercase',
                    letterSpacing: '0.5px'
                  }}>
                    {mentionSearch ? `Searching: "${mentionSearch}"` : 'Recent Images'}
                  </div>
                  <div style={{
                    display: 'flex',
                    gap: '6px',
                    fontSize: '11px',
                    color: '#64748b'
                  }}>
                    <span style={{
                      backgroundColor: '#1e293b',
                      padding: '2px 6px',
                      borderRadius: '4px',
                      border: '1px solid #334155'
                    }}>↑↓</span>
                    <span style={{
                      backgroundColor: '#1e293b',
                      padding: '2px 6px',
                      borderRadius: '4px',
                      border: '1px solid #334155'
                    }}>Enter</span>
                    <span style={{
                      backgroundColor: '#1e293b',
                      padding: '2px 6px',
                      borderRadius: '4px',
                      border: '1px solid #334155'
                    }}>Esc</span>
                  </div>
                </div>

                {/* Images List */}
                {filteredImages.length === 0 ? (
                  <div style={{
                    padding: '32px 16px',
                    textAlign: 'center',
                    color: '#64748b',
                    fontSize: '14px'
                  }}>
                    {images.length === 0 ? (
                      <>
                        <div style={{ fontSize: '32px', marginBottom: '8px' }}>📷</div>
                        <div style={{ marginBottom: '4px' }}>No images uploaded yet</div>
                        <div style={{ fontSize: '12px', color: '#475569' }}>Upload an image first to use @ mentions</div>
                      </>
                    ) : (
                      'No images found'
                    )}
                  </div>
                ) : (
                  <div style={{ padding: '8px' }}>
                    {filteredImages.map((img, index) => (
                      <button
                        key={img.id}
                        data-dropdown-index={index}
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          console.log('Click no botão da imagem:', img.name);
                          selectMentionImage(img);
                        }}
                        type="button"
                        style={{
                          width: '100%',
                          padding: '12px',
                          border: selectedDropdownIndex === index ? '2px solid #3b82f6' : '2px solid transparent',
                          backgroundColor: selectedDropdownIndex === index ? '#334155' : 'transparent',
                          color: '#fff',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '14px',
                          textAlign: 'left',
                          transition: 'all 0.2s ease',
                          borderRadius: '12px',
                          marginBottom: '4px',
                          animation: `fadeIn 0.3s ease-out ${index * 0.05}s both`,
                          transform: selectedDropdownIndex === index ? 'translateX(4px) scale(1.02)' : 'translateX(0)',
                          boxShadow: selectedDropdownIndex === index ? '0 4px 12px rgba(59, 130, 246, 0.3)' : 'none'
                        }}
                        onMouseEnter={(e) => {
                          setSelectedDropdownIndex(index);
                          e.currentTarget.style.backgroundColor = '#334155';
                          e.currentTarget.style.transform = 'translateX(4px) scale(1.02)';
                        }}
                        onMouseLeave={(e) => {
                          if (selectedDropdownIndex !== index) {
                            e.currentTarget.style.backgroundColor = 'transparent';
                            e.currentTarget.style.transform = 'translateX(0)';
                          }
                        }}
                      >
                        {/* Image with number badge */}
                        <div style={{ position: 'relative', flexShrink: 0 }}>
                          <img
                            src={img.url}
                            alt={img.name}
                            style={{
                              width: '52px',
                              height: '52px',
                              objectFit: 'cover',
                              borderRadius: '10px',
                              border: '2px solid #3b82f6'
                            }}
                          />
                          <div style={{
                            position: 'absolute',
                            top: '-6px',
                            right: '-6px',
                            backgroundColor: selectedDropdownIndex === index ? '#10b981' : '#3b82f6',
                            color: '#fff',
                            width: '20px',
                            height: '20px',
                            borderRadius: '50%',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: '11px',
                            fontWeight: 'bold',
                            border: '2px solid #1e293b',
                            transition: 'all 0.2s ease',
                            transform: selectedDropdownIndex === index ? 'scale(1.15)' : 'scale(1)',
                            boxShadow: selectedDropdownIndex === index ? '0 0 12px rgba(16, 185, 129, 0.6)' : 'none'
                          }}>
                            {index + 1}
                          </div>
                        </div>

                        {/* Text content */}
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{
                            fontWeight: '600',
                            fontSize: '15px',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap',
                            color: '#f1f5f9',
                            marginBottom: '2px'
                          }}>
                            @{img.name}
                          </div>
                          {img.tags && (
                            <div style={{
                              fontSize: '13px',
                              color: '#94a3b8',
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                              whiteSpace: 'nowrap'
                            }}>
                              {img.tags}
                            </div>
                          )}
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}

            <div style={styles.promptBox}>
              {/* Selected Images Preview - Design elegante e profissional */}
              {selectedImages.length > 0 && (
                <div style={{ 
                  display: 'flex', 
                  gap: '10px', 
                  marginBottom: '12px', 
                  flexWrap: 'wrap',
                  animation: 'fadeIn 0.3s ease-out'
                }}>
                  {selectedImages.map((img, index) => {
                    const isHovered = hoveredImageId === img.id;
                    
                    return (
                      <div 
                        key={img.id} 
                        style={{ 
                          position: 'relative', 
                          flexShrink: 0,
                          animation: `fadeIn 0.3s ease-out ${index * 0.1}s both`
                        }}
                        onMouseEnter={() => setHoveredImageId(img.id)}
                        onMouseLeave={() => setHoveredImageId(null)}
                      >
                        <div style={{
                          position: 'relative',
                          width: '64px',
                          height: '64px',
                          borderRadius: '8px',
                          overflow: 'hidden',
                          border: '2px solid #3b82f6',
                          boxShadow: isHovered ? '0 6px 16px rgba(59, 130, 246, 0.5)' : '0 4px 12px rgba(59, 130, 246, 0.3)',
                          transition: 'all 0.2s ease',
                          transform: isHovered ? 'scale(1.05)' : 'scale(1)'
                        }}
                        >
                          <img 
                            src={img.url} 
                            alt={img.name} 
                            style={{ 
                              width: '100%', 
                              height: '100%', 
                              objectFit: 'cover',
                              pointerEvents: 'none'
                            }} 
                          />
                          
                          {/* Botão X minimalista - só aparece no hover */}
                          <button
                            onClick={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                              removeSelectedImage(img.id);
                            }}
                            style={{ 
                              position: 'absolute', 
                              top: '4px', 
                              right: '4px', 
                              backgroundColor: 'rgba(0, 0, 0, 0.2)', 
                              color: '#fff', 
                              border: 'none', 
                              borderRadius: '50%', 
                              width: '20px', 
                              height: '20px', 
                              cursor: 'pointer', 
                              fontSize: '12px',
                              fontWeight: '600',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              transition: 'all 0.2s ease',
                              backdropFilter: 'blur(8px)',
                              WebkitBackdropFilter: 'blur(8px)',
                              padding: 0,
                              lineHeight: 1,
                              zIndex: 10,
                              opacity: isHovered ? 1 : 0,
                              transform: isHovered ? 'scale(1)' : 'scale(0.8)',
                              pointerEvents: isHovered ? 'auto' : 'none'
                            }}
                            onMouseEnter={(e) => {
                              e.currentTarget.style.backgroundColor = 'rgba(0, 0, 0, 0.4)';
                              e.currentTarget.style.transform = 'scale(1.1)';
                            }}
                            onMouseLeave={(e) => {
                              e.currentTarget.style.backgroundColor = 'rgba(0, 0, 0, 0.2)';
                              e.currentTarget.style.transform = 'scale(1)';
                            }}
                          >
                            ✕
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Prompt Input */}
              <div style={{ position: 'relative', marginBottom: '16px' }} className="mention-container">
                <textarea
                  ref={promptRef}
                  value={prompt}
                  onChange={handlePromptChange}
                  onKeyDown={handleKeyDown}
                  placeholder="Describe an image or change the generation type"
                  rows={3}
                  style={styles.textarea}
                />
              </div>

              {/* Controls */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <button onClick={() => setShowUploadModal(true)} style={styles.button}>
                    🖼️ Image
                  </button>
                  <div style={{ position: 'relative' }} className="aspect-ratio-container">
                    <button 
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        setShowAspectRatioMenu(!showAspectRatioMenu);
                      }} 
                      style={{ ...styles.button, display: 'flex', alignItems: 'center', gap: '8px' }}
                    >
                      ⬜ {aspectRatio}
                    </button>
                    {/* Aspect Ratio Dropdown */}
                    {showAspectRatioMenu && (
                      <div style={{
                        position: 'absolute',
                        bottom: '100%',
                        left: 0,
                        marginBottom: '8px',
                        backgroundColor: '#27272a',
                        border: '1px solid #374151',
                        borderRadius: '8px',
                        padding: '8px',
                        display: 'flex',
                        gap: '8px',
                        zIndex: 100
                      }}>
                        {aspectRatios.map(ratio => (
                          <button
                            key={ratio.value}
                            onClick={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                              console.log('Selecionando aspect ratio:', ratio.value);
                              setAspectRatio(ratio.value);
                              setShowAspectRatioMenu(false);
                            }}
                            type="button"
                            style={{
                              padding: '8px 16px',
                              borderRadius: '8px',
                              fontSize: '14px',
                              border: 'none',
                              cursor: 'pointer',
                              backgroundColor: aspectRatio === ratio.value ? '#3b82f6' : '#18181b',
                              color: '#fff',
                              transition: 'all 0.2s ease'
                            }}
                            onMouseEnter={(e) => {
                              if (aspectRatio !== ratio.value) {
                                e.currentTarget.style.backgroundColor = '#27272a';
                              }
                            }}
                            onMouseLeave={(e) => {
                              if (aspectRatio !== ratio.value) {
                                e.currentTarget.style.backgroundColor = '#18181b';
                              }
                            }}
                          >
                            {ratio.label}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                  <button style={styles.button}>📐</button>
                  <button style={styles.button}>✨</button>
                </div>
                <button onClick={handleGenerate} disabled={!prompt.trim()} style={{
                  ...styles.generateButton(!prompt.trim()),
                  transform: isGenerateClicked ? 'scale(0.95) translateY(4px)' : 'scale(1) translateY(0)',
                  transition: 'all 0.2s cubic-bezier(0.34, 1.56, 0.64, 1)'
                }}>
                  ➕ Generate
                </button>
              </div>
            </div>
          </div>
        
        </div>
      )}

      {/* Upload Modal */}
      {showUploadModal && (
        <div style={styles.modal}>
          <div style={styles.modalContent}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <h3 style={{ fontSize: '20px', fontWeight: 'bold', margin: 0 }}>Upload Image</h3>
              <button
                onClick={() => {
                  setShowUploadModal(false);
                  setPreviewUrl('');
                  setUploadName('');
                  setUploadTags('');
                }}
                style={{ backgroundColor: 'transparent', border: 'none', color: '#fff', cursor: 'pointer', padding: '4px', borderRadius: '4px' }}
              >
                ✕
              </button>
            </div>

            {!previewUrl ? (
              <label style={{ display: 'block', border: '2px dashed #374151', borderRadius: '12px', padding: '32px', textAlign: 'center', cursor: 'pointer' }}>
                <div style={{ fontSize: '48px', marginBottom: '8px' }}>📤</div>
                <div style={{ fontSize: '14px', color: '#9ca3af' }}>Click to upload</div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileSelect}
                  style={{ display: 'none' }}
                />
              </label>
            ) : (
              <div>
                <img src={previewUrl} alt="Preview" style={{ width: '100%', height: '192px', objectFit: 'cover', borderRadius: '8px', marginBottom: '16px' }} />
                <div style={{ marginBottom: '12px' }}>
                  <label style={{ display: 'block', fontSize: '14px', color: '#9ca3af', marginBottom: '4px' }}>Name *</label>
                  <input
                    type="text"
                    value={uploadName}
                    onChange={(e) => setUploadName(e.target.value)}
                    style={{ width: '100%', backgroundColor: '#27272a', color: '#fff', border: 'none', padding: '8px 12px', borderRadius: '8px', outline: 'none' }}
                  />
                </div>
                <div style={{ marginBottom: '16px' }}>
                  <label style={{ display: 'block', fontSize: '14px', color: '#9ca3af', marginBottom: '4px' }}>Tags</label>
                  <input
                    type="text"
                    value={uploadTags}
                    onChange={(e) => setUploadTags(e.target.value)}
                    placeholder="nature, tree, landscape"
                    style={{ width: '100%', backgroundColor: '#27272a', color: '#fff', border: 'none', padding: '8px 12px', borderRadius: '8px', outline: 'none' }}
                  />
                </div>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <button
                    onClick={() => {
                      setPreviewUrl('');
                      setUploadName('');
                      setUploadTags('');
                    }}
                    style={{ flex: 1, backgroundColor: '#27272a', color: '#fff', border: 'none', padding: '12px 16px', borderRadius: '8px', cursor: 'pointer' }}
                  >
                    Cancel
                  </button>
                  <button
                    onClick={saveImage}
                    style={{ flex: 1, backgroundColor: '#3b82f6', color: '#fff', border: 'none', padding: '12px 16px', borderRadius: '8px', cursor: 'pointer' }}
                  >
                    Save
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      <style>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.5; }
        }
        @keyframes slideDown {
          0% {
            opacity: 0;
            transform: translateY(-20px);
          }
          100% {
            opacity: 1;
            transform: translateY(0);
          }
        }
        @keyframes slideUp {
          0% {
            opacity: 1;
            transform: translateY(0);
          }
          100% {
            opacity: 0;
            transform: translateY(-20px);
          }
        }
        @keyframes fadeIn {
          0% {
            opacity: 0;
            transform: translateX(-10px);
          }
          100% {
            opacity: 1;
            transform: translateX(0);
          }
        }
        @keyframes fadeInUp {
          0% {
            opacity: 0;
            transform: translateY(30px);
          }
          100% {
            opacity: 1;
            transform: translateY(0);
          }
        }
        @keyframes slideUpFromBottom {
          0% {
            opacity: 0;
            transform: translate3d(0, 100px, 0);
          }
          100% {
            opacity: 1;
            transform: translate3d(0, 0, 0);
          }
        }
        @keyframes fadeInDown {
          0% {
            opacity: 0;
            transform: translate3d(0, 80px, 0);
          }
          100% {
            opacity: 1;
            transform: translate3d(0, 0, 0);
          }
        }
        .mention-dropdown.closing {
          animation: slideUp 0.3s ease-out forwards;
        }
      `}</style>
    </div>
  );
};

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ClxyIA />
  </React.StrictMode>,
);