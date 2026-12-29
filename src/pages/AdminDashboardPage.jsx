import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { api } from '../services/api';
import { uploadImage } from '../services/uploadService';
import AdminImageManager from '../components/AdminImageManager';
import {
  initialCategories,
  initialProperties,
  initialProjects,
  initialServices,
  initialSliders,
  initialTestimonials,
  initialSettings,
  initialSiteContent,
  initialSiteAssets
} from '../data/mockData';
import {
  Building2,
  Layers,
  PhoneCall,
  Users,
  FileText,
  Image,
  Settings,
  ShieldCheck,
  LogOut,
  Plus,
  Trash2,
  Edit3,
  Search,
  ExternalLink,
  Upload,
  MessageCircle,
  Check,
  X,
  RefreshCw,
  TrendingUp,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  Download,
  Copy,
  Database,
  MapPin,
  Award,
  Sliders as SlidersIcon,
  DollarSign,
  Briefcase,
  Star,
  Quote,
  ArrowUp,
  ArrowDown,
  Eye,
  EyeOff,
  Globe,
  Phone,
  Mail,
  Share2
} from 'lucide-react';

export default function AdminDashboardPage() {
  const navigate = useNavigate();
  const [token, setToken] = useState(localStorage.getItem('sbp_admin_token') || '');
  const [loading, setLoading] = useState(true);
  const [syncStatus, setSyncStatus] = useState('connected');

  // Navigation tabs
  const [activeTab, setActiveTab] = useState('overview'); // 'overview' | 'buy-a-property' | 'sliders' | 'services' | 'testimonials' | 'enquiries' | 'content'
  const [buySubTab, setBuySubTab] = useState('all'); // 'all' | 'properties' | 'projects' | 'categories'
  const [contentSubTab, setContentSubTab] = useState('homepage'); // 'homepage' | 'about' | 'contact' | 'footer' | 'seo'
  const [toast, setToast] = useState(null);

  // Core Data States
  const [stats, setStats] = useState(null);
  const [properties, setProperties] = useState(initialProperties);
  const [categories, setCategories] = useState(initialCategories);
  const [projects, setProjects] = useState(initialProjects);
  const [services, setServices] = useState(initialServices);
  const [sliders, setSliders] = useState(initialSliders);
  const [testimonials, setTestimonials] = useState(initialTestimonials);
  const [enquiries, setEnquiries] = useState([]);
  const [settings, setSettings] = useState(initialSettings);
  const [content, setContent] = useState(initialSiteContent);
  const [siteAssets, setSiteAssets] = useState(initialSiteAssets);
  const [mediaList, setMediaList] = useState([]);

  // Search & Filter States
  const [propSearch, setPropSearch] = useState('');
  const [propCategoryFilter, setPropCategoryFilter] = useState('all');
  const [leadSearch, setLeadSearch] = useState('');
  const [leadStatusFilter, setLeadStatusFilter] = useState('all');

  // Modals & Upload state
  const [uploadingImage, setUploadingImage] = useState(false);
  const [uploadStatusMsg, setUploadStatusMsg] = useState(null);

  // 1. Property Modal State
  const [propertyModalOpen, setPropertyModalOpen] = useState(false);
  const [editingPropertyId, setEditingPropertyId] = useState(null);
  const [propForm, setPropForm] = useState({
    title: '',
    categorySlug: 'apartments',
    categoryName: 'Apartment',
    price: '₹ 75 Lakhs',
    priceNumber: 7500000,
    location: 'Tellapur, Hyderabad',
    city: 'Hyderabad',
    area: '1,350 Sq.Ft',
    areaSqFt: 1350,
    bedrooms: '3 BHK',
    bathrooms: '3 Baths',
    status: 'Available',
    featured: false,
    images: ['https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=1000&q=80'],
    description: '',
    amenities: '100% Vastu, Car Parking, Power Backup, 24/7 Security',
    mapCoordinates: '17.3850, 78.4867'
  });

  // 2. Project Modal State
  const [projectModalOpen, setProjectModalOpen] = useState(false);
  const [editingProjectId, setEditingProjectId] = useState(null);
  const [projForm, setProjForm] = useState({
    name: '',
    tagline: '',
    location: 'Tellapur, Hyderabad',
    type: 'Villas & Premium Apartments',
    status: 'Ongoing Project',
    startingPrice: '₹ 80 Lakhs - 2 Cr',
    image: 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=1000&q=80',
    description: '',
    highlights: 'HMDA Approved, Clubhouse, Swimming Pool, 40-60ft BT Roads'
  });

  // 3. Category Modal State
  const [categoryModalOpen, setCategoryModalOpen] = useState(false);
  const [editingCategorySlug, setEditingCategorySlug] = useState(null);
  const [catForm, setCatForm] = useState({
    name: '',
    slug: '',
    description: '',
    image: 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1000&q=80'
  });

  // 4. Service Modal State
  const [serviceModalOpen, setServiceModalOpen] = useState(false);
  const [editingServiceId, setEditingServiceId] = useState(null);
  const [servForm, setServForm] = useState({
    title: '',
    tagline: '',
    image: '/images/services/service-1-residential.png',
    description: '',
    deliverables: ''
  });

  // 5. Slider Modal State
  const [sliderModalOpen, setSliderModalOpen] = useState(false);
  const [editingSliderId, setEditingSliderId] = useState(null);
  const [sliderForm, setSliderForm] = useState({
    title: '',
    subtitle: '',
    description: '',
    desktopImage: '',
    mobileImage: '',
    buttonText: 'Explore Ventures',
    buttonUrl: '/buy-a-property',
    badge: 'Telangana Growth Corridor',
    active: true
  });

  // 6. Testimonial Modal State
  const [testimonialModalOpen, setTestimonialModalOpen] = useState(false);
  const [editingTestimonialId, setEditingTestimonialId] = useState(null);
  const [testForm, setTestForm] = useState({
    name: '',
    role: '',
    location: '',
    property: '',
    rating: 5,
    avatar: 'VR',
    avatarBg: 'bg-emerald-600',
    review: ''
  });

  // Protect Admin Route & verify session token against backend
  useEffect(() => {
    if (!token) {
      navigate('/admin/login', { replace: true });
      return;
    }
    api.verifySession(token).then(valid => {
      if (!valid) {
        localStorage.removeItem('sbp_admin_token');
        setToken('');
        navigate('/admin/login', { replace: true });
        return;
      }
      loadAllData();
    });
  }, [token, navigate]);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  };

  // ROBUST DATA LOADING WITH PROMISE.ALLSETTLED
  const loadAllData = async () => {
    setLoading(true);
    try {
      const results = await Promise.allSettled([
        api.getAdminStats(token),
        api.getProperties(),
        api.getCategories(),
        api.getProjects(),
        api.getServices(),
        api.getSliders(),
        api.getTestimonials(),
        api.getEnquiries(token),
        api.getSettings(),
        api.getContent(),
        api.getMediaLibrary(),
        api.getAssets()
      ]);

      const [
        sRes, propsRes, catsRes, projsRes, srvsRes,
        slidersRes, testRes, enqsRes, settRes, contRes, mediaRes, assetsRes
      ] = results;

      if (sRes.status === 'fulfilled' && sRes.value) {
        setStats(sRes.value);
      }
      if (propsRes.status === 'fulfilled' && Array.isArray(propsRes.value) && propsRes.value.length > 0) {
        setProperties(propsRes.value);
      }
      if (catsRes.status === 'fulfilled' && Array.isArray(catsRes.value) && catsRes.value.length > 0) {
        setCategories(catsRes.value);
      }
      if (projsRes.status === 'fulfilled' && Array.isArray(projsRes.value) && projsRes.value.length > 0) {
        setProjects(projsRes.value);
      }
      if (srvsRes.status === 'fulfilled' && Array.isArray(srvsRes.value) && srvsRes.value.length > 0) {
        setServices(srvsRes.value);
      }
      if (slidersRes.status === 'fulfilled' && Array.isArray(slidersRes.value) && slidersRes.value.length > 0) {
        setSliders(slidersRes.value);
      }
      if (testRes.status === 'fulfilled' && Array.isArray(testRes.value) && testRes.value.length > 0) {
        setTestimonials(testRes.value);
      }
      if (enqsRes.status === 'fulfilled' && Array.isArray(enqsRes.value)) {
        setEnquiries(enqsRes.value);
      }
      if (settRes.status === 'fulfilled' && settRes.value) {
        setSettings(settRes.value);
      }
      if (contRes.status === 'fulfilled' && contRes.value) {
        setContent(contRes.value);
      }
      if (mediaRes.status === 'fulfilled' && Array.isArray(mediaRes.value)) {
        setMediaList(mediaRes.value);
      }
      if (assetsRes?.status === 'fulfilled' && Array.isArray(assetsRes.value) && assetsRes.value.length > 0) {
        setSiteAssets(assetsRes.value);
      }

      setSyncStatus('connected');
    } catch (err) {
      console.warn('Sync notice:', err);
      setSyncStatus('cached');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    await api.logout();
    navigate('/admin/login', { replace: true });
  };

  // Image upload handling
  const handleFileUpload = async (file, onUploaded) => {
    if (!file) return;
    setUploadingImage(true);
    setUploadStatusMsg({ type: 'info', text: 'Uploading & optimizing image...' });
    try {
      const result = await uploadImage(file, { token });
      if (result.url) {
        onUploaded(result.url);
        setUploadStatusMsg({ type: 'success', text: 'Image uploaded! Click Save Changes below to publish live.' });
        showToast('Image uploaded! Click Save Changes to publish live.');
      }
    } catch (err) {
      const msg = err?.message || 'Image upload failed';
      setUploadStatusMsg({ type: 'error', text: msg });
      showToast(msg, 'error');
    } finally {
      setUploadingImage(false);
    }
  };

  // =========================================================
  // 1. PROPERTY ACTIONS
  // =========================================================
  const handleOpenAddProperty = () => {
    setEditingPropertyId(null);
    setPropForm({
      title: '',
      categorySlug: categories[0]?.slug || 'plots',
      categoryName: categories[0]?.name || 'Plot',
      price: '₹ 65 Lakhs',
      priceNumber: 6500000,
      location: 'Tellapur, Hyderabad',
      city: 'Hyderabad',
      area: '1,500 Sq.Ft',
      areaSqFt: 1500,
      bedrooms: '3 BHK',
      bathrooms: '3 Baths',
      status: 'Available',
      featured: false,
      images: ['https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=1000&q=80'],
      description: 'Prime HMDA & DTCP approved property with clear title, immediate registration, and high appreciation value.',
      amenities: '100% Vastu, Clear Title Deeds, Immediate Registration, 40ft BT Roads',
      mapCoordinates: '17.3850, 78.4867'
    });
    setPropertyModalOpen(true);
  };

  const handleEditProperty = (prop) => {
    setEditingPropertyId(prop.id);
    const resolvedImages = Array.isArray(prop.images) && prop.images.length > 0
      ? prop.images.filter(Boolean)
      : (typeof prop.images === 'string' && prop.images.trim()
        ? [prop.images.trim()]
        : (prop.image ? [prop.image] : ['https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=1000&q=80']));

    setPropForm({
      title: prop.title || '',
      categorySlug: prop.categorySlug || 'apartments',
      categoryName: prop.categoryName || 'Apartment',
      price: prop.price || '₹ 50 Lakhs',
      priceNumber: prop.priceNumber || 5000000,
      location: prop.location || 'Hyderabad',
      city: prop.city || 'Hyderabad',
      area: prop.area || '1,200 Sq.Ft',
      areaSqFt: prop.areaSqFt || 1200,
      bedrooms: prop.bedrooms || '3 BHK',
      bathrooms: prop.bathrooms || '2 Baths',
      status: prop.status || 'Available',
      featured: Boolean(prop.featured),
      images: resolvedImages,
      description: prop.description || '',
      amenities: Array.isArray(prop.amenities) ? prop.amenities.join(', ') : (prop.amenities || ''),
      mapCoordinates: prop.mapCoordinates || '17.3850, 78.4867'
    });
    setPropertyModalOpen(true);
  };

  const handleSaveProperty = async (e) => {
    e.preventDefault();
    try {
      const selectedCat = categories.find(c => c.slug === propForm.categorySlug);
      const payload = {
        ...propForm,
        categoryName: selectedCat ? selectedCat.name : propForm.categoryName
      };

      if (editingPropertyId) {
        await api.updateProperty(editingPropertyId, payload, token);
        showToast('Property updated successfully on main website!');
      } else {
        await api.createProperty(payload, token);
        showToast('New property published live on website!');
      }

      setPropertyModalOpen(false);
      loadAllData();
    } catch (err) {
      showToast(err.message || 'Error saving property', 'error');
    }
  };

  const handleDeleteProperty = async (id, title) => {
    if (!window.confirm(`Permanently delete "${title}" from the website?`)) return;
    try {
      await api.deleteProperty(id, token);
      showToast('Property removed from public listings');
      loadAllData();
    } catch {
      showToast('Failed to delete property', 'error');
    }
  };

  const handleTogglePropertyStatus = async (prop) => {
    const nextStatus = prop.status?.toLowerCase() === 'available' ? 'Sold' : 'Available';
    try {
      await api.updateProperty(prop.id, { ...prop, status: nextStatus }, token);
      showToast(`Property marked as ${nextStatus}`);
      loadAllData();
    } catch {
      showToast('Error updating status', 'error');
    }
  };

  const handleToggleFeatured = async (prop) => {
    try {
      await api.updateProperty(prop.id, { ...prop, featured: !prop.featured }, token);
      showToast(prop.featured ? 'Removed from Featured' : 'Marked as Featured Listing');
      loadAllData();
    } catch {
      showToast('Error updating featured state', 'error');
    }
  };

  // =========================================================
  // 2. PROJECT ACTIONS
  // =========================================================
  const handleOpenAddProject = () => {
    setEditingProjectId(null);
    setProjForm({
      name: '',
      tagline: '',
      location: 'Tellapur, Hyderabad',
      type: 'Villas & Premium Apartments',
      status: 'Ongoing Project',
      startingPrice: '₹ 75 Lakhs',
      image: 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=1000&q=80',
      description: 'Exclusive master-planned community with ultra-modern clubhouse, sports courts, and green corridors.',
      highlights: 'HMDA Approved, 25,000 Sq.Ft Clubhouse, 40-60ft BT Roads, 100% Vastu'
    });
    setProjectModalOpen(true);
  };

  const handleEditProject = (proj) => {
    setEditingProjectId(proj.id);
    setProjForm({
      name: proj.name || '',
      tagline: proj.tagline || '',
      location: proj.location || '',
      type: proj.type || '',
      status: proj.status || 'Ongoing Project',
      startingPrice: proj.startingPrice || proj.priceRange || '₹ 80 Lakhs',
      image: proj.image || '',
      description: proj.description || '',
      highlights: proj.highlights || ''
    });
    setProjectModalOpen(true);
  };

  const handleSaveProject = async (e) => {
    e.preventDefault();
    try {
      if (editingProjectId) {
        await api.updateProject(editingProjectId, projForm, token);
        showToast('Project updated successfully on main website!');
      } else {
        await api.createProject(projForm, token);
        showToast('New Landmark Project published on main website!');
      }
      setProjectModalOpen(false);
      loadAllData();
    } catch (err) {
      showToast(err.message || 'Error saving project', 'error');
    }
  };

  const handleDeleteProject = async (id, name) => {
    if (!window.confirm(`Permanently delete project "${name}" from the website?`)) return;
    try {
      await api.deleteProject(id, token);
      showToast('Project removed from public website');
      loadAllData();
    } catch {
      showToast('Failed to delete project', 'error');
    }
  };

  // =========================================================
  // 3. CATEGORY ACTIONS
  // =========================================================
  const handleOpenAddCategory = () => {
    setEditingCategorySlug(null);
    setCatForm({
      name: '',
      slug: '',
      description: 'Verified real estate category in Hyderabad with HMDA/DTCP approvals.',
      image: 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1000&q=80'
    });
    setCategoryModalOpen(true);
  };

  const handleEditCategory = (cat) => {
    setEditingCategorySlug(cat.slug);
    setCatForm({
      name: cat.name || '',
      slug: cat.slug || '',
      description: cat.description || '',
      image: cat.image || 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1000&q=80'
    });
    setCategoryModalOpen(true);
  };

  const handleSaveCategory = async (e) => {
    e.preventDefault();
    try {
      if (editingCategorySlug) {
        await api.updateCategory(editingCategorySlug, catForm, token);
        showToast('Category updated successfully on main website!');
      } else {
        await api.createCategory(catForm, token);
        showToast('New Category added to public website!');
      }
      setCategoryModalOpen(false);
      loadAllData();
    } catch (err) {
      showToast(err.message || 'Error saving category', 'error');
    }
  };

  const handleDeleteCategory = async (slug, name) => {
    if (!window.confirm(`Permanently delete category "${name}"?`)) return;
    try {
      await api.deleteCategory(slug, token);
      showToast('Category removed from website');
      loadAllData();
    } catch {
      showToast('Failed to delete category', 'error');
    }
  };

  // =========================================================
  // 4. SERVICES ACTIONS
  // =========================================================
  const handleOpenAddService = () => {
    setEditingServiceId(null);
    setServForm({
      title: '',
      tagline: '',
      image: '/images/services/service-1-residential.png',
      description: '',
      deliverables: 'HMDA & DTCP layout verification\nMicro-market price benchmarking\nTitle search & link document audit\nDirect personalized advisory session'
    });
    setServiceModalOpen(true);
  };

  const handleEditService = (srv) => {
    setEditingServiceId(srv.id);
    const delivs = Array.isArray(srv.deliverables) ? srv.deliverables.join('\n') : (srv.deliverables || '');
    setServForm({
      title: srv.title || '',
      tagline: srv.tagline || '',
      image: srv.image || '/images/services/service-1-residential.png',
      description: srv.description || '',
      deliverables: delivs
    });
    setServiceModalOpen(true);
  };

  const handleSaveService = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        title: servForm.title,
        tagline: servForm.tagline,
        image: servForm.image || '/images/services/service-1-residential.png',
        description: servForm.description,
        deliverables: servForm.deliverables.split('\n').map(s => s.trim()).filter(Boolean)
      };

      if (editingServiceId) {
        await api.updateService(editingServiceId, payload, token);
        showToast('Service updated! Changes are live on public /services page.');
      } else {
        await api.createService(payload, token);
        showToast('New Service published live on public /services page!');
      }
      setServiceModalOpen(false);
      loadAllData();
    } catch (err) {
      showToast(err.message || 'Error saving service', 'error');
    }
  };

  const handleDeleteService = async (id, title) => {
    if (!window.confirm(`Permanently delete service "${title}" from the main website?`)) return;
    try {
      await api.deleteService(id, token);
      showToast('Service removed! Change is live on main website.');
      loadAllData();
    } catch {
      showToast('Failed to delete service', 'error');
    }
  };

  // =========================================================
  // 5. SLIDER ACTIONS (DYNAMIC HOMEPAGE CAROUSEL)
  // =========================================================
  const handleOpenAddSlider = () => {
    setEditingSliderId(null);
    setSliderForm({
      title: '',
      subtitle: '',
      description: 'HMDA & DTCP Approved Ventures across Telangana growth corridors.',
      desktopImage: '/assets/hero-slide-1-plots.png',
      mobileImage: '/assets/hero-slide-1-plots.png',
      buttonText: 'Explore Ventures',
      buttonUrl: '/buy-a-property',
      badge: 'Telangana Growth Corridor',
      active: true
    });
    setSliderModalOpen(true);
  };

  const handleEditSlider = (slide) => {
    setEditingSliderId(slide.id);
    setSliderForm({
      title: slide.title || slide.heading || '',
      subtitle: slide.subtitle || '',
      description: slide.description || '',
      desktopImage: slide.desktopImage || slide.image || '',
      mobileImage: slide.mobileImage || slide.desktopImage || slide.image || '',
      buttonText: slide.buttonText || slide.ctaText || 'Explore Ventures',
      buttonUrl: slide.buttonUrl || slide.ctaLink || '/buy-a-property',
      badge: slide.badge || slide.taglinePill || 'Telangana Growth Corridor',
      active: slide.active !== false
    });
    setSliderModalOpen(true);
  };

  const handleSaveSlider = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...sliderForm,
        heading: sliderForm.title,
        taglinePill: sliderForm.badge,
        ctaText: sliderForm.buttonText,
        ctaLink: sliderForm.buttonUrl,
        image: sliderForm.desktopImage
      };

      if (editingSliderId) {
        await api.updateSlider(editingSliderId, payload, token);
        showToast('Slider updated! Changes are live on homepage carousel.');
      } else {
        await api.createSlider(payload, token);
        showToast('New hero slider added to homepage!');
      }
      setSliderModalOpen(false);
      loadAllData();
    } catch (err) {
      showToast(err.message || 'Error saving slider', 'error');
    }
  };

  const handleDeleteSlider = async (id, title) => {
    if (!window.confirm(`Permanently delete hero slide "${title}"?`)) return;
    try {
      await api.deleteSlider(id, token);
      showToast('Slide removed from homepage carousel');
      loadAllData();
    } catch {
      showToast('Failed to delete slide', 'error');
    }
  };

  const handleToggleSliderActive = async (slide) => {
    try {
      const updated = { ...slide, active: !slide.active };
      await api.updateSlider(slide.id, updated, token);
      showToast(slide.active ? 'Slide deactivated' : 'Slide activated on homepage!');
      loadAllData();
    } catch {
      showToast('Error updating slide status', 'error');
    }
  };

  const handleMoveSlider = async (index, direction) => {
    const targetIdx = direction === 'up' ? index - 1 : index + 1;
    if (targetIdx < 0 || targetIdx >= sliders.length) return;

    const newSliders = [...sliders];
    const temp = newSliders[index];
    newSliders[index] = newSliders[targetIdx];
    newSliders[targetIdx] = temp;

    setSliders(newSliders);
    try {
      await api.reorderSliders(newSliders.map(s => s.id), token);
      showToast('Slider order re-arranged and synced!');
    } catch {
      showToast('Reorder failed to save to server', 'error');
      loadAllData();
    }
  };

  // =========================================================
  // 6. TESTIMONIAL ACTIONS (CLIENT REVIEWS)
  // =========================================================
  const handleOpenAddTestimonial = () => {
    setEditingTestimonialId(null);
    setTestForm({
      name: '',
      role: 'NRI Investor (USA)',
      location: 'Choutuppal RRR & NH-65 Belt',
      property: 'Open Plot in HMDA Gated Layout',
      rating: 5,
      avatar: 'VR',
      avatarBg: 'bg-emerald-600',
      review: ''
    });
    setTestimonialModalOpen(true);
  };

  const handleEditTestimonial = (t) => {
    setEditingTestimonialId(t.id);
    setTestForm({
      name: t.name || '',
      role: t.role || '',
      location: t.location || '',
      property: t.property || '',
      rating: t.rating || 5,
      avatar: t.avatar || (t.name ? t.name.slice(0, 2).toUpperCase() : 'CL'),
      avatarBg: t.avatarBg || 'bg-emerald-600',
      review: t.review || ''
    });
    setTestimonialModalOpen(true);
  };

  const handleSaveTestimonial = async (e) => {
    e.preventDefault();
    try {
      if (editingTestimonialId) {
        await api.updateTestimonial(editingTestimonialId, testForm, token);
        showToast('Client review updated live!');
      } else {
        await api.createTestimonial(testForm, token);
        showToast('New client review added to live website marquee!');
      }
      setTestimonialModalOpen(false);
      loadAllData();
    } catch (err) {
      showToast(err.message || 'Error saving review', 'error');
    }
  };

  const handleDeleteTestimonial = async (id, name) => {
    if (!window.confirm(`Permanently delete review by "${name}"?`)) return;
    try {
      await api.deleteTestimonial(id, token);
      showToast('Review removed from website');
      loadAllData();
    } catch {
      showToast('Failed to delete review', 'error');
    }
  };

  // =========================================================
  // 7. LEADS / ENQUIRIES ACTIONS
  // =========================================================
  const handleUpdateLeadStatus = async (id, newStatus) => {
    try {
      await api.updateEnquiry(id, { status: newStatus }, token);
      showToast(`Lead status updated to ${newStatus}`);
      loadAllData();
    } catch {
      showToast('Failed to update lead status', 'error');
    }
  };

  const handleDeleteLead = async (id) => {
    if (!window.confirm('Delete this inquiry record?')) return;
    try {
      await api.deleteEnquiry(id, token);
      showToast('Lead record deleted');
      loadAllData();
    } catch {
      showToast('Failed to delete lead', 'error');
    }
  };

  const exportLeadsToCSV = () => {
    if (enquiries.length === 0) {
      showToast('No inquiries available to export', 'error');
      return;
    }
    const headers = ['ID', 'Date', 'Name', 'Phone', 'Email', 'Property Type', 'Property Title', 'Budget', 'Status', 'Message'];
    const rows = enquiries.map(e => [
      e.id,
      e.createdAt ? new Date(e.createdAt).toLocaleDateString() : '',
      `"${(e.name || '').replace(/"/g, '""')}"`,
      `"${e.phone || ''}"`,
      `"${e.email || ''}"`,
      `"${e.propertyType || ''}"`,
      `"${e.propertyTitle || ''}"`,
      `"${e.budget || ''}"`,
      `"${e.status || 'New'}"`,
      `"${(e.message || '').replace(/"/g, '""')}"`
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `super-best-properties-leads-${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast('Leads exported to CSV successfully!');
  };

  // =========================================================
  // 8. CONTENT CMS ACTIONS
  // =========================================================
  const handleSaveSettings = async (e) => {
    e.preventDefault();
    try {
      await api.updateSettings(settings, token);
      showToast('Website Settings synchronized live across the site!');
      loadAllData();
    } catch {
      showToast('Error saving settings', 'error');
    }
  };

  const handleSaveSiteContent = async (e) => {
    e.preventDefault();
    try {
      await api.updateContent(content, token);
      showToast('Website Content synchronized live across all pages!');
      loadAllData();
    } catch {
      showToast('Error saving content', 'error');
    }
  };

  // Filtered properties
  const filteredProperties = properties.filter(p => {
    const matchesSearch = !propSearch ||
      (p.title && p.title.toLowerCase().includes(propSearch.toLowerCase())) ||
      (p.location && p.location.toLowerCase().includes(propSearch.toLowerCase()));

    const matchesCat = propCategoryFilter === 'all' || p.categorySlug === propCategoryFilter;
    return matchesSearch && matchesCat;
  });

  // Filtered inquiries
  const filteredEnquiries = enquiries.filter(e => {
    const matchesSearch = !leadSearch ||
      (e.name && e.name.toLowerCase().includes(leadSearch.toLowerCase())) ||
      (e.phone && e.phone.includes(leadSearch)) ||
      (e.propertyTitle && e.propertyTitle.toLowerCase().includes(leadSearch.toLowerCase()));

    const matchesStatus = leadStatusFilter === 'all' || (e.status || 'new').toLowerCase() === leadStatusFilter.toLowerCase();
    return matchesSearch && matchesStatus;
  });

  const availablePropsCount = properties.filter(p => (p.status || '').toLowerCase() === 'available').length;
  const soldPropsCount = properties.filter(p => (p.status || '').toLowerCase() === 'sold').length;
  const activeSlidersCount = sliders.filter(s => s.active !== false).length;
  const newLeadsCount = enquiries.filter(e => (e.status || 'new').toLowerCase() === 'new').length;

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-100 flex flex-col font-sans">

      {/* Toast Notification */}
      {toast && (
        <div className={`fixed top-5 right-5 z-50 px-5 py-3 rounded-2xl shadow-2xl flex items-center space-x-3 text-sm font-bold border transition-all animate-fade-in ${toast.type === 'error'
          ? 'bg-red-950/95 border-red-500/80 text-red-200'
          : 'bg-neutral-900/95 border-gold-400 text-gold-300'
          }`}>
          {toast.type === 'error' ? <AlertCircle className="w-5 h-5 text-red-400" /> : <CheckCircle2 className="w-5 h-5 text-gold-400" />}
          <span>{toast.message}</span>
        </div>
      )}

      {/* TOP HEADER BAR */}
      <header className="h-16 bg-neutral-900/90 border-b border-neutral-800 sticky top-0 z-40 backdrop-blur-md flex items-center justify-between px-4 sm:px-6">

        <div className="flex items-center space-x-3">
          <Link to="/" className="flex items-center space-x-2.5 group py-1" aria-label="Super Best Properties">
            <img
              src="/assets/logo.png"
              alt="Super Best Properties Logo"
              className="h-10 sm:h-11 w-auto max-w-[220px] object-contain transition-transform duration-300 group-hover:scale-105"
            />
          </Link>
          <div className="hidden sm:flex items-center space-x-2 pl-3 border-l border-neutral-800 text-xs">
            <span className="inline-block w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            <span className="text-neutral-400 font-semibold">Admin Panel & CMS</span>
          </div>
        </div>

        <div className="flex items-center space-x-3">
          <div className="hidden md:flex items-center space-x-2 px-3 py-1.5 rounded-full bg-neutral-950 border border-neutral-800 text-xs text-neutral-400">
            <Database className="w-3.5 h-3.5 text-gold-400" />
            <span>Database: Live Synced</span>
          </div>

          <a
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="px-3.5 py-1.5 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-neutral-200 text-xs font-bold flex items-center space-x-1.5 transition-all"
          >
            <span>Live Site</span>
            <ExternalLink className="w-3.5 h-3.5 text-gold-400" />
          </a>

          <button
            onClick={handleLogout}
            className="px-3.5 py-1.5 rounded-xl bg-red-950/60 hover:bg-red-900 border border-red-500/30 text-red-300 text-xs font-bold flex items-center space-x-1.5 transition-all"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Logout</span>
          </button>
        </div>

      </header>

      {/* TOP PILL NAVIGATION BAR */}
      <div className="bg-neutral-900/70 border-b border-neutral-800 px-4 sm:px-6 py-3.5 overflow-x-auto scrollbar-none sticky top-16 z-30 backdrop-blur-md">
        <div className="flex items-center justify-start md:justify-center mx-auto space-x-2 min-w-max max-w-7xl">

          <button
            onClick={() => setActiveTab('overview')}
            className={`px-4 py-2 rounded-full text-xs font-bold flex items-center space-x-2 transition-all ${activeTab === 'overview'
              ? 'bg-gold-500 text-black shadow-lg shadow-gold-500/20'
              : 'bg-neutral-900 hover:bg-neutral-800 text-neutral-300 border border-neutral-800'
              }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Overview</span>
          </button>

          <button
            onClick={() => { setActiveTab('buy-a-property'); setBuySubTab('all'); }}
            className={`px-4 py-2 rounded-full text-xs font-bold flex items-center space-x-2 transition-all ${activeTab === 'buy-a-property'
              ? 'bg-gold-500 text-black shadow-lg shadow-gold-500/20'
              : 'bg-neutral-900 hover:bg-neutral-800 text-neutral-300 border border-neutral-800'
              }`}
          >
            <Building2 className="w-3.5 h-3.5" />
            <span>Properties ({properties.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('sliders')}
            className={`px-4 py-2 rounded-full text-xs font-bold flex items-center space-x-2 transition-all ${activeTab === 'sliders'
              ? 'bg-gold-500 text-black shadow-lg shadow-gold-500/20'
              : 'bg-neutral-900 hover:bg-neutral-800 text-neutral-300 border border-neutral-800'
              }`}
          >
            <SlidersIcon className="w-3.5 h-3.5" />
            <span>Hero Sliders ({sliders.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('images')}
            className={`px-4 py-2 rounded-full text-xs font-bold flex items-center space-x-2 transition-all ${activeTab === 'images'
              ? 'bg-gold-500 text-black shadow-lg shadow-gold-500/20'
              : 'bg-neutral-900 hover:bg-neutral-800 text-neutral-300 border border-neutral-800'
              }`}
          >
            <Image className="w-3.5 h-3.5" />
            <span>App & Website Images ({siteAssets.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('services')}
            className={`px-4 py-2 rounded-full text-xs font-bold flex items-center space-x-2 transition-all ${activeTab === 'services'
              ? 'bg-gold-500 text-black shadow-lg shadow-gold-500/20'
              : 'bg-neutral-900 hover:bg-neutral-800 text-neutral-300 border border-neutral-800'
              }`}
          >
            <Award className="w-3.5 h-3.5" />
            <span>Services ({services.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('testimonials')}
            className={`px-4 py-2 rounded-full text-xs font-bold flex items-center space-x-2 transition-all ${activeTab === 'testimonials'
              ? 'bg-gold-500 text-black shadow-lg shadow-gold-500/20'
              : 'bg-neutral-900 hover:bg-neutral-800 text-neutral-300 border border-neutral-800'
              }`}
          >
            <Star className="w-3.5 h-3.5 text-gold-400" />
            <span>Client Reviews ({testimonials.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('enquiries')}
            className={`px-4 py-2 rounded-full text-xs font-bold flex items-center space-x-2 transition-all ${activeTab === 'enquiries'
              ? 'bg-gold-500 text-black shadow-lg shadow-gold-500/20'
              : 'bg-neutral-900 hover:bg-neutral-800 text-neutral-300 border border-neutral-800'
              }`}
          >
            <MessageCircle className="w-3.5 h-3.5" />
            <span>Leads ({enquiries.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('content')}
            className={`px-4 py-2 rounded-full text-xs font-bold flex items-center space-x-2 transition-all ${activeTab === 'content'
              ? 'bg-gold-500 text-black shadow-lg shadow-gold-500/20'
              : 'bg-neutral-900 hover:bg-neutral-800 text-neutral-300 border border-neutral-800'
              }`}
          >
            <Settings className="w-3.5 h-3.5" />
            <span>Website CMS</span>
          </button>

        </div>
      </div>

      {/* MAIN CONTENT AREA */}
      <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto w-full">

        {/* ========================================================= */}
        {/* TAB 1: OVERVIEW */}
        {/* ========================================================= */}
        {activeTab === 'overview' && (
          <div className="space-y-8 animate-fade-in">

            {/* Overview Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <h1 className="text-2xl sm:text-3xl font-serif font-black text-white">
                  Executive Dashboard Overview
                </h1>
                <p className="text-xs sm:text-sm text-neutral-400 mt-1">
                  Full control over properties catalog, mega ventures, homepage sliders, client reviews, and live leads.
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  onClick={handleOpenAddProperty}
                  className="py-2.5 px-4 rounded-xl gold-gradient-btn text-black font-extrabold text-xs flex items-center space-x-1.5 shadow-lg"
                >
                  <Plus className="w-4 h-4 text-black" />
                  <span>Add Property</span>
                </button>
                <button
                  onClick={handleOpenAddSlider}
                  className="py-2.5 px-4 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-white font-extrabold text-xs flex items-center space-x-1.5 border border-neutral-700 shadow"
                >
                  <SlidersIcon className="w-4 h-4 text-gold-400" />
                  <span>Add Slide</span>
                </button>
              </div>
            </div>

            {/* Metrics Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">

              <div
                onClick={() => { setActiveTab('buy-a-property'); setBuySubTab('properties'); }}
                className="bg-neutral-900 border border-neutral-800 hover:border-gold-500/50 rounded-2xl p-5 transition-all cursor-pointer group shadow-lg"
              >
                <div className="flex items-center justify-between text-neutral-400 text-xs font-bold uppercase">
                  <span>Properties Catalog</span>
                  <Building2 className="w-5 h-5 text-gold-400 group-hover:scale-110 transition-transform" />
                </div>
                <div className="mt-3 text-3xl font-black text-white">{properties.length}</div>
                <div className="mt-1 flex items-center space-x-2 text-xs text-neutral-400">
                  <span className="text-emerald-400 font-bold">{availablePropsCount} Available</span>
                  <span>•</span>
                  <span>{soldPropsCount} Sold</span>
                </div>
              </div>

              <div
                onClick={() => { setActiveTab('buy-a-property'); setBuySubTab('projects'); }}
                className="bg-neutral-900 border border-neutral-800 hover:border-gold-500/50 rounded-2xl p-5 transition-all cursor-pointer group shadow-lg"
              >
                <div className="flex items-center justify-between text-neutral-400 text-xs font-bold uppercase">
                  <span>Landmark Projects</span>
                  <Briefcase className="w-5 h-5 text-blue-400 group-hover:scale-110 transition-transform" />
                </div>
                <div className="mt-3 text-3xl font-black text-white">{projects.length}</div>
                <p className="mt-1 text-xs text-neutral-400">Mega Integrated Townships</p>
              </div>

              <div
                onClick={() => setActiveTab('sliders')}
                className="bg-neutral-900 border border-neutral-800 hover:border-gold-500/50 rounded-2xl p-5 transition-all cursor-pointer group shadow-lg"
              >
                <div className="flex items-center justify-between text-neutral-400 text-xs font-bold uppercase">
                  <span>Hero Sliders</span>
                  <SlidersIcon className="w-5 h-5 text-purple-400 group-hover:scale-110 transition-transform" />
                </div>
                <div className="mt-3 text-3xl font-black text-white">{sliders.length}</div>
                <p className="mt-1 text-xs text-emerald-400 font-bold">{activeSlidersCount} Active on Homepage</p>
              </div>

              <div
                onClick={() => setActiveTab('enquiries')}
                className="bg-neutral-900 border border-neutral-800 hover:border-gold-500/50 rounded-2xl p-5 transition-all cursor-pointer group shadow-lg"
              >
                <div className="flex items-center justify-between text-neutral-400 text-xs font-bold uppercase">
                  <span>Total Leads</span>
                  <MessageCircle className="w-5 h-5 text-green-400 group-hover:scale-110 transition-transform" />
                </div>
                <div className="mt-3 text-3xl font-black text-white">{enquiries.length}</div>
                <p className="mt-1 text-xs text-gold-400 font-bold">{newLeadsCount} New Submissions</p>
              </div>

            </div>

            {/* Second Row Metrics: Categories, Services, Reviews, Live Status */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">

              <div
                onClick={() => { setActiveTab('buy-a-property'); setBuySubTab('categories'); }}
                className="bg-neutral-900/70 border border-neutral-800 hover:border-neutral-700 rounded-2xl p-4 transition-all cursor-pointer"
              >
                <div className="text-xs font-bold uppercase text-neutral-400 flex items-center justify-between">
                  <span>Property Categories</span>
                  <Layers className="w-4 h-4 text-amber-400" />
                </div>
                <div className="mt-2 text-2xl font-black text-white">{categories.length}</div>
                <p className="text-[11px] text-neutral-500">HMDA, DTCP, Villas, Flats</p>
              </div>

              <div
                onClick={() => setActiveTab('services')}
                className="bg-neutral-900/70 border border-neutral-800 hover:border-neutral-700 rounded-2xl p-4 transition-all cursor-pointer"
              >
                <div className="text-xs font-bold uppercase text-neutral-400 flex items-center justify-between">
                  <span>Advisory Services</span>
                  <Award className="w-4 h-4 text-gold-400" />
                </div>
                <div className="mt-2 text-2xl font-black text-white">{services.length}</div>
                <p className="text-[11px] text-neutral-500">Including NRI & Venture Marketing</p>
              </div>

              <div
                onClick={() => setActiveTab('testimonials')}
                className="bg-neutral-900/70 border border-neutral-800 hover:border-neutral-700 rounded-2xl p-4 transition-all cursor-pointer"
              >
                <div className="text-xs font-bold uppercase text-neutral-400 flex items-center justify-between">
                  <span>Verified Reviews</span>
                  <Star className="w-4 h-4 text-gold-400 fill-gold-400" />
                </div>
                <div className="mt-2 text-2xl font-black text-white">{testimonials.length}</div>
                <p className="text-[11px] text-neutral-500">Continuous Auto-Scrolling Marquee</p>
              </div>

              <div className="bg-neutral-900/70 border border-neutral-800 rounded-2xl p-4">
                <div className="text-xs font-bold uppercase text-neutral-400 flex items-center justify-between">
                  <span>System Engine</span>
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                </div>
                <div className="mt-2 text-base font-bold text-emerald-400 flex items-center space-x-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span>
                  <span>100% Operational</span>
                </div>
                <p className="text-[11px] text-neutral-500">Live API & Instant Synchronization</p>
              </div>

            </div>

            {/* Quick Actions & Recent Items Preview */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

              {/* Recent Properties Preview */}
              <div className="p-6 rounded-3xl bg-neutral-900 border border-neutral-800 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-serif font-bold text-lg text-white flex items-center space-x-2">
                    <Building2 className="w-5 h-5 text-gold-400" />
                    <span>Featured Catalog Properties</span>
                  </h3>
                  <button
                    onClick={() => { setActiveTab('buy-a-property'); setBuySubTab('properties'); }}
                    className="text-xs font-bold text-gold-400 hover:underline"
                  >
                    View All ({properties.length}) →
                  </button>
                </div>

                <div className="space-y-3">
                  {properties.slice(0, 4).map(p => (
                    <div key={p.id} className="flex items-center justify-between p-3 rounded-2xl bg-neutral-950/80 border border-neutral-800">
                      <div className="flex items-center space-x-3 min-w-0">
                        <img
                          src={Array.isArray(p.images) ? p.images[0] : (p.image || '/assets/logo.png')}
                          alt=""
                          className="w-12 h-12 rounded-xl object-cover shrink-0 bg-neutral-800"
                        />
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-white truncate">{p.title}</p>
                          <p className="text-[11px] text-neutral-400 truncate">{p.location}</p>
                        </div>
                      </div>
                      <div className="text-right shrink-0 pl-3">
                        <span className="text-xs font-bold text-gold-400 block">{p.price}</span>
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${(p.status || '').toLowerCase() === 'available' ? 'bg-emerald-950 text-emerald-400' : 'bg-neutral-800 text-neutral-400'
                          }`}>
                          {p.status || 'Available'}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Recent Customer Inquiries */}
              <div className="p-6 rounded-3xl bg-neutral-900 border border-neutral-800 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-serif font-bold text-lg text-white flex items-center space-x-2">
                    <MessageCircle className="w-5 h-5 text-green-400" />
                    <span>Recent Customer Leads</span>
                  </h3>
                  <button
                    onClick={() => setActiveTab('enquiries')}
                    className="text-xs font-bold text-gold-400 hover:underline"
                  >
                    Manage Leads ({enquiries.length}) →
                  </button>
                </div>

                {enquiries.length === 0 ? (
                  <div className="p-8 text-center rounded-2xl bg-neutral-950/50 border border-neutral-800/60 space-y-2">
                    <MessageCircle className="w-8 h-8 text-neutral-600 mx-auto" />
                    <p className="text-xs text-neutral-400">No new inquiries at this moment.</p>
                    <p className="text-[11px] text-neutral-500">Live submissions from website forms will appear here in real-time.</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {enquiries.slice(0, 4).map(e => (
                      <div key={e.id} className="flex items-center justify-between p-3 rounded-2xl bg-neutral-950/80 border border-neutral-800">
                        <div>
                          <p className="text-xs font-bold text-white">{e.name}</p>
                          <p className="text-[11px] text-neutral-400">{e.phone} • {e.propertyType || 'General Enquiry'}</p>
                        </div>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-gold-950 text-gold-300 border border-gold-800">
                          {e.status || 'New'}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

            </div>

          </div>
        )}

        {/* ========================================================= */}
        {/* TAB 2: BUY A PROPERTY (PROPERTIES, PROJECTS, CATEGORIES) */}
        {/* ========================================================= */}
        {activeTab === 'buy-a-property' && (
          <div className="space-y-6 animate-fade-in">

            {/* Header with Sub-tabs */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <h1 className="text-2xl sm:text-3xl font-serif font-black text-white">
                  Buy a Property Management
                </h1>
                <p className="text-xs sm:text-sm text-neutral-400 mt-1">
                  Manage live listings, featured venture highlights, and category taxonomies.
                </p>
              </div>

              <div className="flex gap-2">
                <button
                  onClick={handleOpenAddProperty}
                  className="py-2.5 px-4 rounded-xl gold-gradient-btn text-black font-extrabold text-xs flex items-center space-x-1.5 shadow-lg"
                >
                  <Plus className="w-4 h-4 text-black" />
                  <span>Add Property</span>
                </button>
                <button
                  onClick={handleOpenAddProject}
                  className="py-2.5 px-4 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-white font-extrabold text-xs flex items-center space-x-1.5 border border-neutral-700 shadow"
                >
                  <Plus className="w-4 h-4 text-blue-400" />
                  <span>Add Project</span>
                </button>
                <button
                  onClick={handleOpenAddCategory}
                  className="py-2.5 px-3 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-white font-bold text-xs flex items-center space-x-1 border border-neutral-700 shadow"
                >
                  <Plus className="w-4 h-4 text-amber-400" />
                  <span>Category</span>
                </button>
              </div>
            </div>

            {/* Sub-tab Switcher */}
            <div className="flex items-center space-x-2 border-b border-neutral-800 pb-3">
              <button
                onClick={() => setBuySubTab('all')}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${buySubTab === 'all' ? 'bg-gold-500 text-black' : 'bg-neutral-900 text-neutral-400 hover:text-white'
                  }`}
              >
                All Listings ({properties.length})
              </button>
              <button
                onClick={() => setBuySubTab('projects')}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${buySubTab === 'projects' ? 'bg-gold-500 text-black' : 'bg-neutral-900 text-neutral-400 hover:text-white'
                  }`}
              >
                Projects ({projects.length})
              </button>
              <button
                onClick={() => setBuySubTab('categories')}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${buySubTab === 'categories' ? 'bg-gold-500 text-black' : 'bg-neutral-900 text-neutral-400 hover:text-white'
                  }`}
              >
                Categories ({categories.length})
              </button>
            </div>

            {/* Filter and Search Bar for Properties */}
            {buySubTab !== 'categories' && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-4 rounded-2xl bg-neutral-900 border border-neutral-800">
                <div className="relative">
                  <Search className="w-4 h-4 text-neutral-500 absolute left-3.5 top-3.5" />
                  <input
                    type="text"
                    value={propSearch}
                    onChange={(e) => setPropSearch(e.target.value)}
                    placeholder="Search by title, location, area..."
                    className="w-full bg-neutral-950 border border-neutral-800 rounded-xl pl-10 pr-4 py-2.5 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-gold-500"
                  />
                </div>

                <div>
                  <select
                    value={propCategoryFilter}
                    onChange={(e) => setPropCategoryFilter(e.target.value)}
                    className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3.5 py-2.5 text-xs text-neutral-300 focus:outline-none focus:border-gold-500"
                  >
                    <option value="all">All Categories ({properties.length})</option>
                    {categories.map(c => (
                      <option key={c.slug} value={c.slug}>{c.name}</option>
                    ))}
                  </select>
                </div>

                <div className="flex items-center justify-between text-xs text-neutral-400 px-2 font-semibold">
                  <span>Showing {filteredProperties.length} of {properties.length}</span>
                </div>
              </div>
            )}

            {/* Properties Grid */}
            {(buySubTab === 'all' || buySubTab === 'properties') && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredProperties.map(prop => (
                  <div
                    key={prop.id}
                    className="bg-neutral-900 border border-neutral-800 hover:border-gold-500/50 rounded-3xl overflow-hidden transition-all duration-300 flex flex-col justify-between group shadow-xl"
                  >
                    <div>
                      {/* Property Image & Status Badges */}
                      <div className="relative h-48 bg-neutral-800 overflow-hidden">
                        <img
                          src={Array.isArray(prop.images) ? prop.images[0] : (prop.image || '/assets/logo.png')}
                          alt={prop.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
                          <span className="px-2.5 py-1 rounded-full bg-black/80 backdrop-blur-md text-[10px] font-bold text-gold-300 border border-gold-500/30">
                            {prop.categoryName || 'Plot'}
                          </span>
                          {prop.featured && (
                            <span className="px-2.5 py-1 rounded-full bg-gold-500 text-black text-[10px] font-black uppercase">
                              Featured
                            </span>
                          )}
                        </div>
                        <div className="absolute top-3 right-3">
                          <button
                            onClick={() => handleTogglePropertyStatus(prop)}
                            className={`px-3 py-1 rounded-full text-[10px] font-extrabold uppercase shadow transition-all ${(prop.status || '').toLowerCase() === 'available'
                              ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                              : 'bg-neutral-800 hover:bg-neutral-700 text-neutral-300'
                              }`}
                          >
                            {prop.status || 'Available'}
                          </button>
                        </div>
                      </div>

                      {/* Content */}
                      <div className="p-5 space-y-2">
                        <div className="flex items-baseline justify-between">
                          <span className="text-lg font-black text-gold-400">{prop.price}</span>
                          <span className="text-xs text-neutral-400 font-semibold">{prop.area}</span>
                        </div>
                        <h3 className="font-bold text-white text-sm line-clamp-1 group-hover:text-gold-300 transition-colors">
                          {prop.title}
                        </h3>
                        <p className="text-xs text-neutral-400 flex items-center space-x-1">
                          <MapPin className="w-3.5 h-3.5 text-gold-500 shrink-0" />
                          <span className="truncate">{prop.location}</span>
                        </p>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="p-4 bg-neutral-950/60 border-t border-neutral-800/80 flex items-center justify-between">
                      <button
                        onClick={() => handleToggleFeatured(prop)}
                        className={`text-xs font-semibold ${prop.featured ? 'text-gold-400' : 'text-neutral-500 hover:text-neutral-300'}`}
                      >
                        {prop.featured ? '★ Featured' : '☆ Feature'}
                      </button>

                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => handleEditProperty(prop)}
                          className="px-3 py-1.5 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-neutral-200 text-xs font-bold flex items-center space-x-1"
                        >
                          <Edit3 className="w-3.5 h-3.5 text-gold-400" />
                          <span>Edit</span>
                        </button>
                        <button
                          onClick={() => handleDeleteProperty(prop.id, prop.title)}
                          className="px-3 py-1.5 rounded-xl bg-red-950/60 hover:bg-red-900 text-red-300 text-xs font-bold flex items-center space-x-1"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Delete</span>
                        </button>
                      </div>
                    </div>

                  </div>
                ))}
              </div>
            )}

            {/* Projects Subtab */}
            {buySubTab === 'projects' && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {projects.map(proj => (
                  <div
                    key={proj.id}
                    className="bg-neutral-900 border border-neutral-800 hover:border-gold-500/50 rounded-3xl overflow-hidden transition-all duration-300 flex flex-col justify-between group shadow-xl"
                  >
                    <div>
                      <div className="relative h-44 bg-neutral-800 overflow-hidden">
                        <img
                          src={proj.image || '/assets/logo.png'}
                          alt={proj.name}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                        <div className="absolute top-3 left-3">
                          <span className="px-2.5 py-1 rounded-full bg-blue-900/90 text-blue-200 text-[10px] font-bold">
                            {proj.status || 'Ongoing Project'}
                          </span>
                        </div>
                      </div>

                      <div className="p-5 space-y-2">
                        <h3 className="font-bold text-white text-base">{proj.name}</h3>
                        <p className="text-xs text-neutral-400 flex items-center space-x-1">
                          <MapPin className="w-3.5 h-3.5 text-gold-500 shrink-0" />
                          <span>{proj.location}</span>
                        </p>
                        <p className="text-xs font-bold text-gold-400">{proj.startingPrice || proj.priceRange}</p>
                        <p className="text-xs text-neutral-300 line-clamp-2">{proj.description}</p>
                      </div>
                    </div>

                    <div className="p-4 bg-neutral-950/60 border-t border-neutral-800/80 flex items-center justify-end space-x-2">
                      <button
                        onClick={() => handleEditProject(proj)}
                        className="px-3 py-1.5 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-neutral-200 text-xs font-bold flex items-center space-x-1"
                      >
                        <Edit3 className="w-3.5 h-3.5 text-gold-400" />
                        <span>Edit</span>
                      </button>
                      <button
                        onClick={() => handleDeleteProject(proj.id, proj.name)}
                        className="px-3 py-1.5 rounded-xl bg-red-950/60 hover:bg-red-900 text-red-300 text-xs font-bold flex items-center space-x-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Delete</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Categories Subtab */}
            {buySubTab === 'categories' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {categories.map(c => (
                  <div key={c.slug} className="p-4 rounded-2xl bg-neutral-900 border border-neutral-800 flex items-center justify-between gap-3">
                    <div className="flex items-center space-x-3 min-w-0">
                      <img
                        src={c.image || '/assets/categories-reference.png'}
                        alt={c.name}
                        className="w-12 h-12 rounded-xl object-cover bg-neutral-800 shrink-0 border border-neutral-700"
                        onError={(e) => { e.currentTarget.src = '/assets/categories-reference.png'; }}
                      />
                      <div className="min-w-0">
                        <h4 className="font-bold text-white text-sm truncate">{c.name}</h4>
                        <p className="text-xs text-neutral-400 font-mono truncate">/buy-a-property?type={c.slug}</p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-1.5">
                      <button
                        onClick={() => handleEditCategory(c)}
                        className="p-2 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-neutral-300"
                        title="Edit Category"
                      >
                        <Edit3 className="w-3.5 h-3.5 text-gold-400" />
                      </button>
                      <button
                        onClick={() => handleDeleteCategory(c.slug, c.name)}
                        className="p-2 rounded-lg bg-red-950/60 hover:bg-red-900 text-red-300"
                        title="Delete Category"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

          </div>
        )}

        {/* ========================================================= */}
        {/* TAB 3: HERO SLIDERS (HOMEPAGE CAROUSEL MANAGEMENT) */}
        {/* ========================================================= */}
        {activeTab === 'sliders' && (
          <div className="space-y-6 animate-fade-in">

            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <h1 className="text-2xl sm:text-3xl font-serif font-black text-white flex items-center space-x-3">
                  <span>Homepage Slider Management</span>
                  <span className="px-3 py-1 rounded-full bg-gold-500/20 text-gold-300 text-xs font-bold border border-gold-500/40">
                    {sliders.length} Slides
                  </span>
                </h1>
                <p className="text-xs sm:text-sm text-neutral-400 mt-1">
                  Reorder, toggle active visibility, edit desktop/mobile photos, titles, and CTA buttons on the homepage carousel.
                </p>
              </div>

              <button
                onClick={handleOpenAddSlider}
                className="py-2.5 px-4 rounded-xl gold-gradient-btn text-black font-extrabold text-xs flex items-center space-x-1.5 shadow-lg"
              >
                <Plus className="w-4 h-4 text-black" />
                <span>Add New Slide</span>
              </button>
            </div>

            {/* Sliders Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {sliders.map((slide, index) => (
                <div
                  key={slide.id}
                  className={`bg-neutral-900 border rounded-3xl overflow-hidden transition-all duration-300 flex flex-col justify-between shadow-xl ${slide.active !== false ? 'border-neutral-800 hover:border-gold-500/60' : 'border-neutral-800/40 opacity-70'
                    }`}
                >
                  <div>
                    {/* Visual Slide Header */}
                    <div className="relative h-48 bg-neutral-950 overflow-hidden group">
                      <img
                        src={slide.desktopImage || slide.image}
                        alt={slide.title}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent"></div>

                      {/* Order and Active badges */}
                      <div className="absolute top-3 left-3 flex items-center space-x-2">
                        <span className="w-7 h-7 rounded-full bg-gold-500 text-black font-black text-xs flex items-center justify-center shadow">
                          #{index + 1}
                        </span>
                        <span className="px-2.5 py-1 rounded-full bg-black/80 backdrop-blur-md text-[10px] font-bold text-white border border-neutral-700">
                          {slide.badge || 'Corridor'}
                        </span>
                      </div>

                      <div className="absolute top-3 right-3 flex items-center space-x-1">
                        <button
                          onClick={() => handleToggleSliderActive(slide)}
                          className={`px-3 py-1 rounded-full text-[10px] font-extrabold uppercase shadow transition-all flex items-center space-x-1 ${slide.active !== false
                            ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                            : 'bg-neutral-800 hover:bg-neutral-700 text-neutral-400'
                            }`}
                        >
                          {slide.active !== false ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                          <span>{slide.active !== false ? 'Active' : 'Inactive'}</span>
                        </button>
                      </div>

                      <div className="absolute bottom-3 left-4 right-4">
                        <h3 className="font-serif font-black text-lg text-white line-clamp-1">
                          {slide.title}
                        </h3>
                        <p className="text-xs text-gold-300 font-semibold line-clamp-1">{slide.subtitle}</p>
                      </div>
                    </div>

                    {/* Slide Details */}
                    <div className="p-5 space-y-3">
                      <p className="text-xs text-neutral-300 line-clamp-2 leading-relaxed">
                        {slide.description}
                      </p>

                      <div className="pt-2 flex flex-wrap items-center justify-between text-xs text-neutral-400 gap-2 border-t border-neutral-800/80">
                        <div>
                          <span className="text-[10px] uppercase font-bold text-neutral-500 block">Button CTA</span>
                          <span className="font-semibold text-white">{slide.buttonText} → <span className="text-gold-400 font-mono">{slide.buttonUrl}</span></span>
                        </div>

                        {slide.mobileImage && slide.mobileImage !== slide.desktopImage && (
                          <span className="text-[10px] px-2 py-0.5 rounded-md bg-neutral-800 text-neutral-300 font-medium">
                            Mobile Photo Set
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Actions & Reordering */}
                  <div className="p-4 bg-neutral-950/70 border-t border-neutral-800/80 flex items-center justify-between">
                    {/* Reorder Buttons */}
                    <div className="flex items-center space-x-1.5">
                      <button
                        onClick={() => handleMoveSlider(index, 'up')}
                        disabled={index === 0}
                        className={`p-2 rounded-xl text-xs font-bold transition-all ${index === 0 ? 'text-neutral-600 cursor-not-allowed' : 'bg-neutral-800 hover:bg-neutral-700 text-neutral-200'
                          }`}
                        title="Move Up"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleMoveSlider(index, 'down')}
                        disabled={index === sliders.length - 1}
                        className={`p-2 rounded-xl text-xs font-bold transition-all ${index === sliders.length - 1 ? 'text-neutral-600 cursor-not-allowed' : 'bg-neutral-800 hover:bg-neutral-700 text-neutral-200'
                          }`}
                        title="Move Down"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    {/* Edit & Delete */}
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => handleEditSlider(slide)}
                        className="px-3 py-1.5 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-neutral-200 text-xs font-bold flex items-center space-x-1"
                      >
                        <Edit3 className="w-3.5 h-3.5 text-gold-400" />
                        <span>Edit</span>
                      </button>
                      <button
                        onClick={() => handleDeleteSlider(slide.id, slide.title)}
                        className="px-3 py-1.5 rounded-xl bg-red-950/60 hover:bg-red-900 text-red-300 text-xs font-bold flex items-center space-x-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Delete</span>
                      </button>
                    </div>
                  </div>

                </div>
              ))}
            </div>

          </div>
        )}

        {/* ========================================================= */}
        {/* TAB 3B: APP & WEBSITE IMAGE MANAGEMENT */}
        {/* ========================================================= */}
        {activeTab === 'images' && (
          <AdminImageManager
            assets={siteAssets}
            token={token}
            onRefresh={loadAllData}
            showToast={showToast}
          />
        )}

        {/* ========================================================= */}
        {/* TAB 4: ADVISORY SERVICES */}
        {/* ========================================================= */}
        {activeTab === 'services' && (
          <div className="space-y-6 animate-fade-in">

            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <h1 className="text-2xl sm:text-3xl font-serif font-black text-white">
                  Real Estate Advisory Services ({services.length})
                </h1>
                <p className="text-xs sm:text-sm text-neutral-400 mt-1">
                  Full 9 services: Open Plots, Villas, Apartments, Commercial, Legal, Loans, Valuation, NRI Advisory, Venture Marketing.
                </p>
              </div>

              <button
                onClick={handleOpenAddService}
                className="py-2.5 px-4 rounded-xl gold-gradient-btn text-black font-extrabold text-xs flex items-center space-x-1.5 shadow-lg"
              >
                <Plus className="w-4 h-4 text-black" />
                <span>Add New Service</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {services.map((srv, idx) => (
                <div
                  key={srv.id}
                  className="bg-neutral-900 border border-neutral-800 hover:border-gold-500/50 rounded-3xl p-6 transition-all duration-300 flex flex-col justify-between shadow-xl"
                >
                  <div>
                    <div className="h-40 rounded-2xl overflow-hidden bg-neutral-950 border border-neutral-800 mb-4 relative">
                      <img
                        src={srv.image || '/images/services/service-1-residential.png'}
                        alt={srv.title}
                        className="w-full h-full object-cover"
                        onError={(e) => { e.currentTarget.src = '/images/services/service-1-residential.png'; }}
                      />
                      <span className="absolute top-2.5 left-2.5 px-2.5 py-1 rounded-full bg-black/80 text-[10px] font-extrabold text-gold-400 border border-gold-500/30">
                        Service #{idx + 1}
                      </span>
                    </div>

                    <h3 className="font-bold text-lg text-white mt-1.5">{srv.title}</h3>
                    {srv.tagline && <p className="text-xs font-semibold text-neutral-400 mt-1">{srv.tagline}</p>}
                    <p className="text-xs text-neutral-300 mt-3 leading-relaxed">{srv.description}</p>

                    {Array.isArray(srv.deliverables) && srv.deliverables.length > 0 && (
                      <div className="mt-4 pt-3 border-t border-neutral-800 space-y-1.5">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-neutral-400 block">Deliverables</span>
                        {srv.deliverables.slice(0, 3).map((d, i) => (
                          <div key={i} className="text-xs text-neutral-400 flex items-start space-x-1.5">
                            <span className="text-gold-400 font-bold">✓</span>
                            <span className="line-clamp-1">{d}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="pt-4 border-t border-neutral-800 flex items-center justify-between mt-4">
                    <span className="text-xs text-neutral-500">Live on /services</span>
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => handleEditService(srv)}
                        className="px-3 py-1.5 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-neutral-200 text-xs font-bold flex items-center space-x-1"
                      >
                        <Edit3 className="w-3.5 h-3.5 text-gold-400" />
                        <span>Edit</span>
                      </button>
                      <button
                        onClick={() => handleDeleteService(srv.id, srv.title)}
                        className="px-3 py-1.5 rounded-xl bg-red-950/60 hover:bg-red-900 text-red-300 text-xs font-bold flex items-center space-x-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Delete</span>
                      </button>
                    </div>
                  </div>

                </div>
              ))}
            </div>

          </div>
        )}

        {/* ========================================================= */}
        {/* TAB 5: TESTIMONIALS / CLIENT REVIEWS */}
        {/* ========================================================= */}
        {activeTab === 'testimonials' && (
          <div className="space-y-6 animate-fade-in">

            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <h1 className="text-2xl sm:text-3xl font-serif font-black text-white flex items-center space-x-3">
                  <span>Verified Client Testimonials</span>
                  <span className="px-3 py-1 rounded-full bg-gold-500/20 text-gold-300 text-xs font-bold border border-gold-500/40">
                    {testimonials.length} Reviews
                  </span>
                </h1>
                <p className="text-xs sm:text-sm text-neutral-400 mt-1">
                  Reviews feed directly into the website's continuous auto-scrolling client review marquee.
                </p>
              </div>

              <button
                onClick={handleOpenAddTestimonial}
                className="py-2.5 px-4 rounded-xl gold-gradient-btn text-black font-extrabold text-xs flex items-center space-x-1.5 shadow-lg"
              >
                <Plus className="w-4 h-4 text-black" />
                <span>Add Client Review</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {testimonials.map(t => (
                <div
                  key={t.id}
                  className="bg-neutral-900 border border-neutral-800 hover:border-gold-500/50 rounded-3xl p-6 transition-all duration-300 flex flex-col justify-between shadow-xl"
                >
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center space-x-1">
                        {[...Array(t.rating || 5)].map((_, i) => (
                          <Star key={i} className="w-4 h-4 fill-gold-400 text-gold-400" />
                        ))}
                      </div>
                      <Quote className="w-5 h-5 text-gold-500/40" />
                    </div>

                    <p className="text-xs text-neutral-300 italic leading-relaxed line-clamp-4">
                      "{t.review}"
                    </p>
                  </div>

                  <div className="mt-5 pt-4 border-t border-neutral-800">
                    <div className="flex items-center space-x-3 mb-3">
                      <div className={`w-9 h-9 rounded-full ${t.avatarBg || 'bg-gold-600'} text-white font-bold flex items-center justify-center text-xs shadow shrink-0`}>
                        {t.avatar || (t.name ? t.name.slice(0, 2).toUpperCase() : 'CL')}
                      </div>
                      <div className="min-w-0">
                        <h4 className="text-xs font-bold text-white truncate">{t.name}</h4>
                        <p className="text-[11px] text-neutral-400 truncate">{t.role}</p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-2 border-t border-neutral-800/60">
                      <span className="text-[10px] text-gold-400/90 truncate max-w-[140px]">{t.property}</span>
                      <div className="flex items-center space-x-1.5">
                        <button
                          onClick={() => handleEditTestimonial(t)}
                          className="p-1.5 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-neutral-300"
                        >
                          <Edit3 className="w-3.5 h-3.5 text-gold-400" />
                        </button>
                        <button
                          onClick={() => handleDeleteTestimonial(t.id, t.name)}
                          className="p-1.5 rounded-lg bg-red-950/60 hover:bg-red-900 text-red-300"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>

                </div>
              ))}
            </div>

          </div>
        )}

        {/* ========================================================= */}
        {/* TAB 6: CUSTOMER ENQUIRIES & LEADS */}
        {/* ========================================================= */}
        {activeTab === 'enquiries' && (
          <div className="space-y-6 animate-fade-in">

            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <h1 className="text-2xl sm:text-3xl font-serif font-black text-white">
                  Customer Enquiries & Leads ({enquiries.length})
                </h1>
                <p className="text-xs sm:text-sm text-neutral-400 mt-1">
                  Direct submissions from contact forms, associate applications, and property inquiries.
                </p>
              </div>

              {enquiries.length > 0 && (
                <button
                  onClick={exportLeadsToCSV}
                  className="py-2.5 px-4 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-white text-xs font-bold flex items-center space-x-2 border border-neutral-700 shadow"
                >
                  <Download className="w-4 h-4 text-gold-400" />
                  <span>Export CSV</span>
                </button>
              )}
            </div>

            {enquiries.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-4 rounded-2xl bg-neutral-900 border border-neutral-800">
                <div className="relative">
                  <Search className="w-4 h-4 text-neutral-500 absolute left-3.5 top-3.5" />
                  <input
                    type="text"
                    value={leadSearch}
                    onChange={(e) => setLeadSearch(e.target.value)}
                    placeholder="Search name, phone, property..."
                    className="w-full bg-neutral-950 border border-neutral-800 rounded-xl pl-10 pr-4 py-2.5 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-gold-500"
                  />
                </div>

                <div>
                  <select
                    value={leadStatusFilter}
                    onChange={(e) => setLeadStatusFilter(e.target.value)}
                    className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3.5 py-2.5 text-xs text-neutral-300 focus:outline-none focus:border-gold-500"
                  >
                    <option value="all">All Lead Statuses ({enquiries.length})</option>
                    <option value="new">New</option>
                    <option value="contacted">Contacted</option>
                    <option value="interested">Interested</option>
                    <option value="converted">Converted</option>
                  </select>
                </div>

                <div className="flex items-center justify-between text-xs text-neutral-400 px-2 font-semibold">
                  <span>{filteredEnquiries.length} Inquiries Found</span>
                </div>
              </div>
            )}

            {enquiries.length === 0 ? (
              <div className="p-12 rounded-3xl bg-neutral-900 border border-neutral-800 text-center space-y-3">
                <div className="w-14 h-14 rounded-full bg-neutral-800 flex items-center justify-center text-neutral-500 mx-auto">
                  <MessageCircle className="w-7 h-7" />
                </div>
                <h3 className="font-serif font-bold text-lg text-white">0 Active Customer Enquiries</h3>
                <p className="text-xs text-neutral-400 max-w-md mx-auto">
                  Your enquiry inbox is currently clear (0). When any customer submits a contact request or property enquiry on the live website, it will immediately appear here in real time.
                </p>
              </div>
            ) : (
              <div className="bg-neutral-900 border border-neutral-800 rounded-3xl overflow-hidden shadow-xl">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-neutral-950 border-b border-neutral-800 text-neutral-400 uppercase font-bold">
                      <tr>
                        <th className="py-3 px-4">Customer</th>
                        <th className="py-3 px-4">Contact</th>
                        <th className="py-3 px-4">Interest / Property</th>
                        <th className="py-3 px-4">Status</th>
                        <th className="py-3 px-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-neutral-800">
                      {filteredEnquiries.map(enq => (
                        <tr key={enq.id} className="hover:bg-neutral-850 transition-colors">
                          <td className="py-3 px-4 font-bold text-white">
                            <div>{enq.name}</div>
                            <div className="text-[11px] text-neutral-400 font-normal">
                              {enq.createdAt ? new Date(enq.createdAt).toLocaleDateString() : 'Recent'}
                            </div>
                          </td>
                          <td className="py-3 px-4">
                            <a href={`tel:${enq.phone}`} className="text-gold-400 hover:underline block font-semibold">{enq.phone}</a>
                            {enq.email && <span className="text-[11px] text-neutral-400">{enq.email}</span>}
                          </td>
                          <td className="py-3 px-4">
                            <span className="font-semibold text-neutral-200">{enq.propertyTitle || enq.propertyType || 'General Consultation'}</span>
                            {enq.budget && <div className="text-[11px] text-gold-500 font-bold">Budget: {enq.budget}</div>}
                          </td>
                          <td className="py-3 px-4">
                            <select
                              value={enq.status || 'New'}
                              onChange={(e) => handleUpdateLeadStatus(enq.id, e.target.value)}
                              className="bg-neutral-950 border border-neutral-800 rounded-lg px-2.5 py-1 text-xs text-neutral-300 font-bold"
                            >
                              <option value="New">New</option>
                              <option value="Contacted">Contacted</option>
                              <option value="Interested">Interested</option>
                              <option value="Converted">Converted</option>
                            </select>
                          </td>
                          <td className="py-3 px-4 text-right">
                            <button
                              onClick={() => handleDeleteLead(enq.id)}
                              className="p-1.5 rounded-lg bg-red-950/60 hover:bg-red-900 text-red-300"
                              title="Delete Record"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

          </div>
        )}

        {/* ========================================================= */}
        {/* TAB 7: COMPLETE WEBSITE CONTENT CMS (MULTI-SUBTAB) */}
        {/* ========================================================= */}
        {activeTab === 'content' && (
          <div className="space-y-6 animate-fade-in max-w-5xl">

            <div>
              <h1 className="text-2xl sm:text-3xl font-serif font-black text-white">
                Website Content Management System (CMS)
              </h1>
              <p className="text-xs sm:text-sm text-neutral-400 mt-1">
                Customize homepage banners, Founder & CEO D. Suresh Baabu credentials, contact details, footer, and SEO.
              </p>
            </div>

            {/* CMS Sub-nav */}
            <div className="flex flex-wrap gap-2 border-b border-neutral-800 pb-3">
              <button
                onClick={() => setContentSubTab('homepage')}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${contentSubTab === 'homepage' ? 'bg-gold-500 text-black' : 'bg-neutral-900 text-neutral-300 hover:bg-neutral-800'
                  }`}
              >
                Homepage Hero & Counters
              </button>
              <button
                onClick={() => setContentSubTab('about')}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${contentSubTab === 'about' ? 'bg-gold-500 text-black' : 'bg-neutral-900 text-neutral-300 hover:bg-neutral-800'
                  }`}
              >
                Founder & CEO & About Us
              </button>
              <button
                onClick={() => setContentSubTab('contact')}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${contentSubTab === 'contact' ? 'bg-gold-500 text-black' : 'bg-neutral-900 text-neutral-300 hover:bg-neutral-800'
                  }`}
              >
                Contact & Social URLs
              </button>
              <button
                onClick={() => setContentSubTab('footer')}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${contentSubTab === 'footer' ? 'bg-gold-500 text-black' : 'bg-neutral-900 text-neutral-300 hover:bg-neutral-800'
                  }`}
              >
                Footer & Legal
              </button>
              <button
                onClick={() => setContentSubTab('seo')}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${contentSubTab === 'seo' ? 'bg-gold-500 text-black' : 'bg-neutral-900 text-neutral-300 hover:bg-neutral-800'
                  }`}
              >
                SEO & Meta Tags
              </button>
            </div>

            {/* CMS SUBTAB 1: HOMEPAGE */}
            {contentSubTab === 'homepage' && content && (
              <form onSubmit={handleSaveSiteContent} className="p-7 rounded-3xl bg-neutral-900 border border-neutral-800 space-y-6">
                <h3 className="font-serif font-bold text-lg text-white">Homepage Hero & Statistics Counters</h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase text-neutral-400 mb-1">Hero Badge Text</label>
                    <input
                      type="text"
                      value={content.hero?.badge || ''}
                      onChange={(e) => setContent({
                        ...content,
                        hero: { ...content.hero, badge: e.target.value }
                      })}
                      className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-gold-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase text-neutral-400 mb-1">Headline Main</label>
                    <input
                      type="text"
                      value={content.hero?.headline || ''}
                      onChange={(e) => setContent({
                        ...content,
                        hero: { ...content.hero, headline: e.target.value }
                      })}
                      className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-gold-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-neutral-400 mb-1">Hero Sub-headline</label>
                  <textarea
                    rows="2"
                    value={content.hero?.subheadline || ''}
                    onChange={(e) => setContent({
                      ...content,
                      hero: { ...content.hero, subheadline: e.target.value }
                    })}
                    className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-gold-500"
                  />
                </div>

                <div className="border-t border-neutral-800 pt-4">
                  <h4 className="text-xs font-bold uppercase text-neutral-400 mb-3">Homepage Impact Counters</h4>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <div>
                      <span className="text-[10px] text-neutral-500 block">Years Experience</span>
                      <input
                        type="text"
                        value={content.counters?.years || '25+'}
                        onChange={(e) => setContent({
                          ...content,
                          counters: { ...content.counters, years: e.target.value }
                        })}
                        className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-xs text-white font-bold"
                      />
                    </div>
                    <div>
                      <span className="text-[10px] text-neutral-500 block">Transaction Value</span>
                      <input
                        type="text"
                        value={content.counters?.transactionValue || '₹500+ Cr'}
                        onChange={(e) => setContent({
                          ...content,
                          counters: { ...content.counters, transactionValue: e.target.value }
                        })}
                        className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-xs text-white font-bold"
                      />
                    </div>
                    <div>
                      <span className="text-[10px] text-neutral-500 block">Happy Families</span>
                      <input
                        type="text"
                        value={content.counters?.happyFamilies || '12,000+'}
                        onChange={(e) => setContent({
                          ...content,
                          counters: { ...content.counters, happyFamilies: e.target.value }
                        })}
                        className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-xs text-white font-bold"
                      />
                    </div>
                    <div>
                      <span className="text-[10px] text-neutral-500 block">Clear Title Record</span>
                      <input
                        type="text"
                        value={content.counters?.clearTitle || '100%'}
                        onChange={(e) => setContent({
                          ...content,
                          counters: { ...content.counters, clearTitle: e.target.value }
                        })}
                        className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-xs text-white font-bold"
                      />
                    </div>
                  </div>
                </div>

                <div className="pt-4 border-t border-neutral-800 flex justify-end">
                  <button type="submit" className="py-3 px-6 rounded-xl gold-gradient-btn text-black font-extrabold text-xs shadow-lg">
                    Save Homepage Content Live
                  </button>
                </div>
              </form>
            )}

            {/* CMS SUBTAB 2: ABOUT US & FOUNDER & CEO */}
            {contentSubTab === 'about' && content && (
              <form onSubmit={handleSaveSiteContent} className="p-7 rounded-3xl bg-neutral-900 border border-neutral-800 space-y-6">
                <div className="flex items-center justify-between pb-3 border-b border-neutral-800">
                  <h3 className="font-serif font-bold text-lg text-white">Founder & CEO D. Suresh Baabu</h3>
                  <span className="text-xs px-2.5 py-1 rounded-full bg-gold-500/20 text-gold-300 font-bold">
                    FOUNDER & CEO
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase text-neutral-400 mb-1">Founder Full Name & Designation</label>
                    <input
                      type="text"
                      value={content.about?.founderName || 'Founder & CEO D. Suresh Baabu'}
                      onChange={(e) => setContent({
                        ...content,
                        about: { ...content.about, founderName: e.target.value }
                      })}
                      className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-gold-500 font-bold"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase text-neutral-400 mb-1">Industry Experience</label>
                    <input
                      type="text"
                      value={content.about?.founderExperience || '25+ Years of Industry Leadership'}
                      onChange={(e) => setContent({
                        ...content,
                        about: { ...content.about, founderExperience: e.target.value }
                      })}
                      className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-gold-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-neutral-400 mb-1">Founder Executive Bio</label>
                  <textarea
                    rows="3"
                    value={content.about?.founderBio || 'With over 25 years of hands-on leadership across Hyderabad real estate, Director & Founder D. Suresh Baabu has guided thousands of families and NRIs towards high-appreciation plotted ventures, clear titles, and generational wealth.'}
                    onChange={(e) => setContent({
                      ...content,
                      about: { ...content.about, founderBio: e.target.value }
                    })}
                    className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-gold-500"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-neutral-800">
                  <div>
                    <label className="block text-xs font-bold uppercase text-neutral-400 mb-1">Our Mission</label>
                    <textarea
                      rows="3"
                      value={content.about?.mission || 'To empower every homebuyer and global investor with 100% verified, legal, and growth-assured real estate assets in Telangana.'}
                      onChange={(e) => setContent({
                        ...content,
                        about: { ...content.about, mission: e.target.value }
                      })}
                      className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-gold-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase text-neutral-400 mb-1">Our Vision</label>
                    <textarea
                      rows="3"
                      value={content.about?.vision || 'Building opportunities. Creating wealth. Becoming the most trusted name for clear-title land investments in South India.'}
                      onChange={(e) => setContent({
                        ...content,
                        about: { ...content.about, vision: e.target.value }
                      })}
                      className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-gold-500"
                    />
                  </div>
                </div>

                <div className="pt-4 border-t border-neutral-800 flex justify-end">
                  <button type="submit" className="py-3 px-6 rounded-xl gold-gradient-btn text-black font-extrabold text-xs shadow-lg">
                    Save About Us & Founder Profile Live
                  </button>
                </div>
              </form>
            )}

            {/* CMS SUBTAB 3: CONTACT & SOCIAL CHANNELS */}
            {contentSubTab === 'contact' && settings && (
              <form onSubmit={handleSaveSettings} className="p-7 rounded-3xl bg-neutral-900 border border-neutral-800 space-y-6">
                <h3 className="font-serif font-bold text-lg text-white">Official Contact Coordinates & Social Handles</h3>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase text-neutral-400 mb-1">Official Calling Phone</label>
                    <input
                      type="text"
                      value={settings.phone || '+91 7075539189'}
                      onChange={(e) => setSettings({ ...settings, phone: e.target.value })}
                      className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-gold-500 font-semibold"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase text-neutral-400 mb-1">WhatsApp Target Phone</label>
                    <input
                      type="text"
                      value={settings.whatsappNumber || '917075539189'}
                      onChange={(e) => setSettings({ ...settings, whatsappNumber: e.target.value })}
                      className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-gold-500 font-semibold"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase text-neutral-400 mb-1">Official Email Address</label>
                    <input
                      type="email"
                      value={settings.email || 'info.superbestproperties@gmail.com'}
                      onChange={(e) => setSettings({ ...settings, email: e.target.value })}
                      className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-gold-500 font-semibold"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-neutral-400 mb-1">Corporate Office Address</label>
                  <textarea
                    rows="2"
                    value={settings.address || 'Vanasthalipuram Main Road, Hyderabad, Telangana – 500070.'}
                    onChange={(e) => setSettings({ ...settings, address: e.target.value })}
                    className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-gold-500"
                  />
                </div>

                <div className="pt-3 border-t border-neutral-800">
                  <h4 className="text-xs font-bold uppercase text-neutral-400 mb-3">Live Social Media Channels</h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <span className="text-[10px] text-blue-400 font-bold block mb-1">Facebook URL</span>
                      <input
                        type="url"
                        value={settings.socialLinks?.facebook || 'https://www.facebook.com/superbestproperties'}
                        onChange={(e) => setSettings({
                          ...settings,
                          socialLinks: { ...settings.socialLinks, facebook: e.target.value }
                        })}
                        className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-xs text-white font-mono"
                      />
                    </div>
                    <div>
                      <span className="text-[10px] text-pink-400 font-bold block mb-1">Instagram URL</span>
                      <input
                        type="url"
                        value={settings.socialLinks?.instagram || 'https://www.instagram.com/info.superbestproperties/'}
                        onChange={(e) => setSettings({
                          ...settings,
                          socialLinks: { ...settings.socialLinks, instagram: e.target.value }
                        })}
                        className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-xs text-white font-mono"
                      />
                    </div>
                    <div>
                      <span className="text-[10px] text-red-400 font-bold block mb-1">YouTube Channel URL</span>
                      <input
                        type="url"
                        value={settings.socialLinks?.youtube || 'https://www.youtube.com/@superbestproperties'}
                        onChange={(e) => setSettings({
                          ...settings,
                          socialLinks: { ...settings.socialLinks, youtube: e.target.value }
                        })}
                        className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-xs text-white font-mono"
                      />
                    </div>
                    <div>
                      <span className="text-[10px] text-blue-300 font-bold block mb-1">LinkedIn Page URL</span>
                      <input
                        type="url"
                        value={settings.socialLinks?.linkedin || 'https://www.linkedin.com/company/69665852/'}
                        onChange={(e) => setSettings({
                          ...settings,
                          socialLinks: { ...settings.socialLinks, linkedin: e.target.value }
                        })}
                        className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-xs text-white font-mono"
                      />
                    </div>
                  </div>
                </div>

                <div className="pt-4 border-t border-neutral-800 flex justify-end">
                  <button type="submit" className="py-3 px-6 rounded-xl gold-gradient-btn text-black font-extrabold text-xs shadow-lg">
                    Save Contact & Social URLs Live
                  </button>
                </div>
              </form>
            )}

            {/* CMS SUBTAB 4: FOOTER & LEGAL */}
            {contentSubTab === 'footer' && settings && (
              <form onSubmit={handleSaveSettings} className="p-7 rounded-3xl bg-neutral-900 border border-neutral-800 space-y-6">
                <h3 className="font-serif font-bold text-lg text-white">Footer Taglines & Legal Disclaimers</h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase text-neutral-400 mb-1">Company Tagline</label>
                    <input
                      type="text"
                      value={settings.tagline || 'BUILDING OPPORTUNITIES. CREATING WEALTH.'}
                      onChange={(e) => setSettings({ ...settings, tagline: e.target.value })}
                      className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-gold-500 font-bold"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase text-neutral-400 mb-1">Copyright Notice</label>
                    <input
                      type="text"
                      value={settings.copyright || '© 2026 Super Best Properties. All Rights Reserved.'}
                      onChange={(e) => setSettings({ ...settings, copyright: e.target.value })}
                      className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-gold-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-neutral-400 mb-1">Company Bio in Footer</label>
                  <textarea
                    rows="3"
                    value={settings.footerBio || 'Your trusted partner in real estate advisory & property solutions across Hyderabad & Telangana. Delivering value-driven opportunities with integrity and transparency.'}
                    onChange={(e) => setSettings({ ...settings, footerBio: e.target.value })}
                    className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-gold-500"
                  />
                </div>

                <div className="pt-4 border-t border-neutral-800 flex justify-end">
                  <button type="submit" className="py-3 px-6 rounded-xl gold-gradient-btn text-black font-extrabold text-xs shadow-lg">
                    Save Footer Settings Live
                  </button>
                </div>
              </form>
            )}

            {/* CMS SUBTAB 5: SEO & META TAGS */}
            {contentSubTab === 'seo' && settings && (
              <form onSubmit={handleSaveSettings} className="p-7 rounded-3xl bg-neutral-900 border border-neutral-800 space-y-6">
                <h3 className="font-serif font-bold text-lg text-white">Search Engine Optimization (SEO)</h3>

                <div>
                  <label className="block text-xs font-bold uppercase text-neutral-400 mb-1">Default Meta Title</label>
                  <input
                    type="text"
                    value={settings.seo?.title || 'Super Best Properties | Best Real Estate in Hyderabad | HMDA DTCP Plots'}
                    onChange={(e) => setSettings({
                      ...settings,
                      seo: { ...settings.seo, title: e.target.value }
                    })}
                    className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-gold-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-neutral-400 mb-1">Default Meta Description</label>
                  <textarea
                    rows="2"
                    value={settings.seo?.description || 'Explore HMDA & DTCP approved plots, luxury gated community villas, and commercial properties in Hyderabad led by Founder & CEO D. Suresh Baabu.'}
                    onChange={(e) => setSettings({
                      ...settings,
                      seo: { ...settings.seo, description: e.target.value }
                    })}
                    className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-gold-500"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase text-neutral-400 mb-1">Target Keywords</label>
                    <input
                      type="text"
                      value={settings.seo?.keywords || 'HMDA plots, DTCP plots, Hyderabad real estate, NRI investments, Super Best Properties'}
                      onChange={(e) => setSettings({
                        ...settings,
                        seo: { ...settings.seo, keywords: e.target.value }
                      })}
                      className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-gold-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase text-neutral-400 mb-1">Canonical URL</label>
                    <input
                      type="url"
                      value={settings.seo?.canonicalUrl || 'https://www.superbestproperties.com/'}
                      onChange={(e) => setSettings({
                        ...settings,
                        seo: { ...settings.seo, canonicalUrl: e.target.value }
                      })}
                      className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-gold-500 font-mono"
                    />
                  </div>
                </div>

                <div className="pt-4 border-t border-neutral-800 flex justify-end">
                  <button type="submit" className="py-3 px-6 rounded-xl gold-gradient-btn text-black font-extrabold text-xs shadow-lg">
                    Save SEO Metadata Live
                  </button>
                </div>
              </form>
            )}

          </div>
        )}

      </main>

      {/* ========================================================= */}
      {/* 1. PROPERTY MODAL (ADD / EDIT) */}
      {/* ========================================================= */}
      {propertyModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-neutral-900 border border-neutral-800 rounded-3xl max-w-2xl w-full p-6 sm:p-8 my-8 shadow-2xl animate-fade-in max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-neutral-800">
              <h2 className="text-xl font-serif font-bold text-white">
                {editingPropertyId ? 'Edit Property Listing' : 'Upload New Property Listing'}
              </h2>
              <button onClick={() => setPropertyModalOpen(false)} className="text-neutral-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveProperty} className="mt-6 space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase text-neutral-300 mb-1">Property Title *</label>
                <input
                  type="text"
                  required
                  value={propForm.title}
                  onChange={(e) => setPropForm({ ...propForm, title: e.target.value })}
                  placeholder="e.g. Ultra Luxury Villa in Tellapur"
                  className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-gold-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase text-neutral-300 mb-1">Category *</label>
                  <select
                    value={propForm.categorySlug}
                    onChange={(e) => setPropForm({ ...propForm, categorySlug: e.target.value })}
                    className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-gold-500"
                  >
                    {categories.map(c => (
                      <option key={c.slug} value={c.slug}>{c.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-neutral-300 mb-1">Price Label *</label>
                  <input
                    type="text"
                    required
                    value={propForm.price}
                    onChange={(e) => setPropForm({ ...propForm, price: e.target.value })}
                    placeholder="e.g. ₹ 85 Lakhs"
                    className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-gold-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase text-neutral-300 mb-1">Location *</label>
                  <input
                    type="text"
                    required
                    value={propForm.location}
                    onChange={(e) => setPropForm({ ...propForm, location: e.target.value })}
                    placeholder="e.g. Tellapur, Hyderabad"
                    className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-gold-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-neutral-300 mb-1">Area / Dimensions</label>
                  <input
                    type="text"
                    value={propForm.area}
                    onChange={(e) => setPropForm({ ...propForm, area: e.target.value })}
                    placeholder="e.g. 1,500 Sq.Ft / 200 Sq.Yds"
                    className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-gold-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-neutral-300 mb-1">Status</label>
                  <select
                    value={propForm.status}
                    onChange={(e) => setPropForm({ ...propForm, status: e.target.value })}
                    className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-gold-500"
                  >
                    <option value="Available">Available</option>
                    <option value="Sold">Sold</option>
                    <option value="Under Negotiation">Under Negotiation</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-neutral-300 mb-1">Property Image *</label>
                {Array.isArray(propForm.images) && propForm.images[0] && (
                  <div className="mb-2 h-32 rounded-xl overflow-hidden bg-neutral-950 border border-neutral-800">
                    <img
                      src={propForm.images[0]}
                      alt="Property preview"
                      className="w-full h-full object-cover"
                      onError={(e) => { e.currentTarget.src = '/assets/hero-slide-1-plots.png'; }}
                    />
                  </div>
                )}
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={Array.isArray(propForm.images) ? propForm.images[0] : ''}
                    onChange={(e) => setPropForm({ ...propForm, images: [e.target.value] })}
                    placeholder="https://images.unsplash.com/photo-..."
                    className="flex-1 bg-neutral-950 border border-neutral-800 rounded-xl px-3.5 py-2.5 text-xs text-white font-mono focus:outline-none focus:border-gold-500"
                  />
                  <label className="py-2.5 px-3 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-gold-400 font-bold text-xs cursor-pointer flex items-center space-x-1 shrink-0">
                    <Upload className="w-3.5 h-3.5" />
                    <span>Upload</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        e.target.value = '';
                        if (file) handleFileUpload(file, (url) => setPropForm(prev => ({ ...prev, images: [url] })));
                      }}
                    />
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-neutral-300 mb-1">Property Description</label>
                <textarea
                  rows="3"
                  value={propForm.description}
                  onChange={(e) => setPropForm({ ...propForm, description: e.target.value })}
                  placeholder="Comprehensive property overview..."
                  className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-gold-500"
                />
              </div>

              <div className="pt-2 flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="propFeatured"
                  checked={propForm.featured}
                  onChange={(e) => setPropForm({ ...propForm, featured: e.target.checked })}
                  className="rounded border-neutral-700 text-gold-500 focus:ring-gold-500"
                />
                <label htmlFor="propFeatured" className="text-xs font-bold text-neutral-300">
                  Feature this property on the homepage
                </label>
              </div>

              <div className="pt-4 border-t border-neutral-800 flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setPropertyModalOpen(false)}
                  className="py-2.5 px-4 rounded-xl bg-neutral-800 text-xs font-bold text-neutral-300"
                >
                  Cancel
                </button>
                <button type="submit" className="py-2.5 px-6 rounded-xl gold-gradient-btn text-black font-extrabold text-xs shadow-lg">
                  {editingPropertyId ? 'Save Changes' : 'Publish Property'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* 2. PROJECT MODAL (ADD / EDIT) */}
      {/* ========================================================= */}
      {projectModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-neutral-900 border border-neutral-800 rounded-3xl max-w-xl w-full p-6 sm:p-8 my-8 shadow-2xl animate-fade-in max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-neutral-800">
              <h2 className="text-xl font-serif font-bold text-white">
                {editingProjectId ? 'Edit Landmark Project' : 'Upload Landmark Project'}
              </h2>
              <button onClick={() => setProjectModalOpen(false)} className="text-neutral-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveProject} className="mt-6 space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase text-neutral-300 mb-1">Project Name *</label>
                <input
                  type="text"
                  required
                  value={projForm.name}
                  onChange={(e) => setProjForm({ ...projForm, name: e.target.value })}
                  placeholder="e.g. SBP Grand County"
                  className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-gold-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase text-neutral-300 mb-1">Location *</label>
                  <input
                    type="text"
                    required
                    value={projForm.location}
                    onChange={(e) => setProjForm({ ...projForm, location: e.target.value })}
                    placeholder="e.g. Tellapur, Hyderabad"
                    className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-gold-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-neutral-300 mb-1">Starting Price Range</label>
                  <input
                    type="text"
                    value={projForm.startingPrice}
                    onChange={(e) => setProjForm({ ...projForm, startingPrice: e.target.value })}
                    placeholder="e.g. ₹ 75 Lakhs - 2 Cr"
                    className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-gold-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-neutral-300 mb-1">Project Image *</label>
                {projForm.image && (
                  <div className="mb-2 h-32 rounded-xl overflow-hidden bg-neutral-950 border border-neutral-800">
                    <img
                      src={projForm.image}
                      alt="Project preview"
                      className="w-full h-full object-cover"
                      onError={(e) => { e.currentTarget.src = '/assets/hero-slide-1-plots.png'; }}
                    />
                  </div>
                )}
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={projForm.image}
                    onChange={(e) => setProjForm({ ...projForm, image: e.target.value })}
                    placeholder="https://images.unsplash.com/photo-..."
                    className="flex-1 bg-neutral-950 border border-neutral-800 rounded-xl px-3.5 py-2.5 text-xs text-white font-mono focus:outline-none focus:border-gold-500"
                  />
                  <label className="py-2.5 px-3 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-gold-400 font-bold text-xs cursor-pointer flex items-center space-x-1 shrink-0">
                    <Upload className="w-3.5 h-3.5" />
                    <span>Upload</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        e.target.value = '';
                        if (file) handleFileUpload(file, (url) => setProjForm(prev => ({ ...prev, image: url })));
                      }}
                    />
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-neutral-300 mb-1">Project Description</label>
                <textarea
                  rows="3"
                  value={projForm.description}
                  onChange={(e) => setProjForm({ ...projForm, description: e.target.value })}
                  placeholder="Master layout amenities..."
                  className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-gold-500"
                />
              </div>

              <div className="pt-4 border-t border-neutral-800 flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setProjectModalOpen(false)}
                  className="py-2.5 px-4 rounded-xl bg-neutral-800 text-xs font-bold text-neutral-300"
                >
                  Cancel
                </button>
                <button type="submit" className="py-2.5 px-6 rounded-xl gold-gradient-btn text-black font-extrabold text-xs shadow-lg">
                  {editingProjectId ? 'Save Changes' : 'Publish Project'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* 3. CATEGORY MODAL (ADD / EDIT) */}
      {/* ========================================================= */}
      {categoryModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-neutral-900 border border-neutral-800 rounded-3xl max-w-md w-full p-6 sm:p-8 my-8 shadow-2xl animate-fade-in">
            <div className="flex items-center justify-between pb-4 border-b border-neutral-800">
              <h2 className="text-xl font-serif font-bold text-white">
                {editingCategorySlug ? 'Edit Category' : 'Add New Category'}
              </h2>
              <button onClick={() => setCategoryModalOpen(false)} className="text-neutral-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveCategory} className="mt-6 space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase text-neutral-300 mb-1">Category Name *</label>
                <input
                  type="text"
                  required
                  value={catForm.name}
                  onChange={(e) => setCatForm({ ...catForm, name: e.target.value })}
                  placeholder="e.g. Farm Houses"
                  className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-gold-500"
                />
              </div>

              {!editingCategorySlug && (
                <div>
                  <label className="block text-xs font-bold uppercase text-neutral-300 mb-1">Slug (URL identifier)</label>
                  <input
                    type="text"
                    value={catForm.slug}
                    onChange={(e) => setCatForm({ ...catForm, slug: e.target.value })}
                    placeholder="e.g. farm-houses (auto-generated if empty)"
                    className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-gold-500"
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-bold uppercase text-neutral-300 mb-1">Category Picture</label>
                {catForm.image && (
                  <div className="mb-2 h-28 rounded-xl overflow-hidden bg-neutral-950 border border-neutral-800">
                    <img
                      src={catForm.image}
                      alt="Category preview"
                      className="w-full h-full object-cover"
                      onError={(e) => { e.currentTarget.src = '/assets/categories-reference.png'; }}
                    />
                  </div>
                )}
                <div className="flex gap-2 mb-3">
                  <input
                    type="text"
                    value={catForm.image}
                    onChange={(e) => setCatForm({ ...catForm, image: e.target.value })}
                    placeholder="Image URL or /api/uploads/..."
                    className="flex-1 bg-neutral-950 border border-neutral-800 rounded-xl px-3.5 py-2.5 text-xs text-white font-mono focus:outline-none focus:border-gold-500"
                  />
                  <label className="py-2.5 px-3 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-gold-400 font-bold text-xs cursor-pointer flex items-center space-x-1 shrink-0">
                    <Upload className="w-3.5 h-3.5" />
                    <span>{uploadingImage ? '...' : 'Upload'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        e.target.value = '';
                        if (file) handleFileUpload(file, (url) => setCatForm(prev => ({ ...prev, image: url })));
                      }}
                    />
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-neutral-300 mb-1">Description</label>
                <textarea
                  rows="3"
                  value={catForm.description}
                  onChange={(e) => setCatForm({ ...catForm, description: e.target.value })}
                  className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-gold-500"
                />
              </div>

              <div className="pt-4 border-t border-neutral-800 flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setCategoryModalOpen(false)}
                  className="py-2.5 px-4 rounded-xl bg-neutral-800 text-xs font-bold text-neutral-300"
                >
                  Cancel
                </button>
                <button type="submit" className="py-2.5 px-6 rounded-xl gold-gradient-btn text-black font-extrabold text-xs shadow-lg">
                  {editingCategorySlug ? 'Save Changes' : 'Create Category'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* 4. SERVICE MODAL (ADD / EDIT) */}
      {/* ========================================================= */}
      {serviceModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-neutral-900 border border-neutral-800 rounded-3xl max-w-xl w-full p-6 sm:p-8 my-8 shadow-2xl animate-fade-in max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-neutral-800">
              <h2 className="text-xl font-serif font-bold text-white">
                {editingServiceId ? 'Edit Advisory Service' : 'Add New Advisory Service'}
              </h2>
              <button onClick={() => setServiceModalOpen(false)} className="text-neutral-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveService} className="mt-6 space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase text-neutral-300 mb-1.5">
                  Grand Service Banner Picture *
                </label>
                <div className="flex flex-col sm:flex-row items-center gap-4 p-4 rounded-2xl bg-neutral-950 border border-neutral-800">
                  <div className="w-full sm:w-44 h-28 rounded-xl overflow-hidden bg-black/80 border border-neutral-700 shrink-0 relative group">
                    <img
                      src={servForm.image || '/images/services/service-1-residential.png'}
                      alt="Service Banner Preview"
                      className="w-full h-full object-cover"
                      onError={(e) => { e.currentTarget.src = '/images/services/service-1-residential.png'; }}
                    />
                  </div>
                  <div className="flex-1 w-full space-y-2">
                    <input
                      type="text"
                      value={servForm.image}
                      onChange={(e) => setServForm({ ...servForm, image: e.target.value })}
                      placeholder="/images/services/service-1-residential.png or image URL"
                      className="w-full bg-neutral-900 border border-neutral-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-gold-500 font-mono"
                    />
                    <label className="inline-flex items-center space-x-1.5 py-2 px-3 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-gold-400 border border-gold-500/30 font-bold text-xs cursor-pointer transition-all">
                      <Upload className="w-3.5 h-3.5" />
                      <span>Upload Picture</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          e.target.value = '';
                          if (file) handleFileUpload(file, (url) => setServForm(prev => ({ ...prev, image: url })));
                        }}
                      />
                    </label>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-neutral-300 mb-1">Service Title *</label>
                <input
                  type="text"
                  required
                  value={servForm.title}
                  onChange={(e) => setServForm({ ...servForm, title: e.target.value })}
                  placeholder="e.g. NRI Property Portfolio Advisory"
                  className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-gold-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-neutral-300 mb-1">Subtitle / Tagline</label>
                <input
                  type="text"
                  value={servForm.tagline}
                  onChange={(e) => setServForm({ ...servForm, tagline: e.target.value })}
                  placeholder="e.g. End-to-End Discovery, Site Visits & Closing Support"
                  className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-gold-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-neutral-300 mb-1">Service Description *</label>
                <textarea
                  rows="3"
                  required
                  value={servForm.description}
                  onChange={(e) => setServForm({ ...servForm, description: e.target.value })}
                  placeholder="Comprehensive scope and advisory details..."
                  className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-gold-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-neutral-300 mb-1">
                  Deliverables Checklist (one per line)
                </label>
                <textarea
                  rows="4"
                  value={servForm.deliverables}
                  onChange={(e) => setServForm({ ...servForm, deliverables: e.target.value })}
                  placeholder="HMDA & DTCP layout verification&#10;Micro-market price benchmarking&#10;Customized site visits with personal advisor"
                  className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3.5 py-2 text-xs text-white font-mono focus:outline-none focus:border-gold-500"
                />
              </div>

              <div className="pt-4 border-t border-neutral-800 flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setServiceModalOpen(false)}
                  className="py-2.5 px-4 rounded-xl bg-neutral-800 text-xs font-bold text-neutral-300"
                >
                  Cancel
                </button>
                <button type="submit" className="py-2.5 px-6 rounded-xl gold-gradient-btn text-black font-extrabold text-xs shadow-lg">
                  {editingServiceId ? 'Save Changes' : 'Publish Service'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* 5. SLIDER MODAL (HOMEPAGE CAROUSEL ADD / EDIT) */}
      {/* ========================================================= */}
      {sliderModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-neutral-900 border border-neutral-800 rounded-3xl max-w-xl w-full p-6 sm:p-8 my-8 shadow-2xl animate-fade-in max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-neutral-800">
              <h2 className="text-xl font-serif font-bold text-white">
                {editingSliderId ? 'Edit Homepage Slider' : 'Add New Homepage Slider'}
              </h2>
              <button onClick={() => setSliderModalOpen(false)} className="text-neutral-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveSlider} className="mt-6 space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase text-neutral-300 mb-1">Slide Headline *</label>
                <input
                  type="text"
                  required
                  value={sliderForm.title}
                  onChange={(e) => setSliderForm({ ...sliderForm, title: e.target.value })}
                  placeholder="e.g. HMDA & DTCP Approved Plots"
                  className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-gold-500 font-bold"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase text-neutral-300 mb-1">Subtitle / Highlight</label>
                  <input
                    type="text"
                    value={sliderForm.subtitle}
                    onChange={(e) => setSliderForm({ ...sliderForm, subtitle: e.target.value })}
                    placeholder="e.g. Strategic High-Growth Corridors"
                    className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-gold-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-neutral-300 mb-1">Top Badge Label</label>
                  <input
                    type="text"
                    value={sliderForm.badge}
                    onChange={(e) => setSliderForm({ ...sliderForm, badge: e.target.value })}
                    placeholder="e.g. Telangana Growth Corridor"
                    className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-gold-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-neutral-300 mb-1">Category Picture</label>
                {catForm.image && (
                  <div className="mb-2 h-28 rounded-xl overflow-hidden bg-neutral-950 border border-neutral-800">
                    <img
                      src={catForm.image}
                      alt="Category preview"
                      className="w-full h-full object-cover"
                      onError={(e) => { e.currentTarget.src = '/assets/categories-reference.png'; }}
                    />
                  </div>
                )}
                <div className="flex gap-2 mb-3">
                  <input
                    type="text"
                    value={catForm.image}
                    onChange={(e) => setCatForm({ ...catForm, image: e.target.value })}
                    placeholder="Image URL or /api/uploads/..."
                    className="flex-1 bg-neutral-950 border border-neutral-800 rounded-xl px-3.5 py-2.5 text-xs text-white font-mono focus:outline-none focus:border-gold-500"
                  />
                  <label className="py-2.5 px-3 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-gold-400 font-bold text-xs cursor-pointer flex items-center space-x-1 shrink-0">
                    <Upload className="w-3.5 h-3.5" />
                    <span>{uploadingImage ? '...' : 'Upload'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        e.target.value = '';
                        if (file) handleFileUpload(file, (url) => setCatForm(prev => ({ ...prev, image: url })));
                      }}
                    />
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-neutral-300 mb-1">Description</label>
                <textarea
                  rows="2"
                  value={sliderForm.description}
                  onChange={(e) => setSliderForm({ ...sliderForm, description: e.target.value })}
                  placeholder="Clear-title open plots near Regional Ring Road (RRR) and Pharma City."
                  className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-gold-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-neutral-300 mb-1">Desktop Background Image *</label>
                {sliderForm.desktopImage && (
                  <div className="mb-2 h-32 rounded-xl overflow-hidden bg-neutral-950 border border-neutral-800 relative">
                    <img
                      src={sliderForm.desktopImage}
                      alt="Desktop slider preview"
                      className="w-full h-full object-cover"
                      onError={(e) => { e.currentTarget.src = '/assets/hero-slide-1-plots.png'; }}
                    />
                    <span className="absolute bottom-2 left-2 px-2 py-0.5 rounded bg-black/80 text-[10px] text-gold-300 font-bold">
                      Desktop Preview
                    </span>
                  </div>
                )}
                <div className="flex gap-2">
                  <input
                    type="text"
                    required
                    value={sliderForm.desktopImage}
                    onChange={(e) => setSliderForm({ ...sliderForm, desktopImage: e.target.value })}
                    placeholder="/assets/hero-slide-1-plots.png or /api/uploads/..."
                    className="flex-1 bg-neutral-950 border border-neutral-800 rounded-xl px-3.5 py-2.5 text-xs text-white font-mono focus:outline-none focus:border-gold-500"
                  />
                  <label className="py-2.5 px-3 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-gold-400 font-bold text-xs cursor-pointer flex items-center space-x-1 shrink-0">
                    <Upload className="w-3.5 h-3.5" />
                    <span>{uploadingImage ? 'Uploading...' : 'Upload'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        e.target.value = '';
                        if (file) handleFileUpload(file, (url) => setSliderForm(prev => ({ ...prev, desktopImage: url })));
                      }}
                    />
                  </label>
                </div>
                {uploadStatusMsg && (
                  <p className={`mt-2 text-xs font-semibold ${
                    uploadStatusMsg.type === 'error' ? 'text-red-400' :
                    uploadStatusMsg.type === 'success' ? 'text-emerald-400' : 'text-gold-300'
                  }`}>
                    {uploadStatusMsg.text}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-neutral-300 mb-1">Mobile Optimized Image (Optional)</label>
                {sliderForm.mobileImage && (
                  <div className="mb-2 h-28 w-24 rounded-xl overflow-hidden bg-neutral-950 border border-neutral-800 relative">
                    <img
                      src={sliderForm.mobileImage}
                      alt="Mobile slider preview"
                      className="w-full h-full object-cover"
                      onError={(e) => { e.currentTarget.src = '/assets/hero-slide-1-plots-mobile.png'; }}
                    />
                    <span className="absolute bottom-1 left-1 px-1.5 py-0.5 rounded bg-black/80 text-[9px] text-gold-300 font-bold">
                      Mobile
                    </span>
                  </div>
                )}
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={sliderForm.mobileImage}
                    onChange={(e) => setSliderForm({ ...sliderForm, mobileImage: e.target.value })}
                    placeholder="Leave empty to use desktop image"
                    className="flex-1 bg-neutral-950 border border-neutral-800 rounded-xl px-3.5 py-2.5 text-xs text-white font-mono focus:outline-none focus:border-gold-500"
                  />
                  <label className="py-2.5 px-3 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-gold-400 font-bold text-xs cursor-pointer flex items-center space-x-1 shrink-0">
                    <Upload className="w-3.5 h-3.5" />
                    <span>Upload</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        e.target.value = '';
                        if (file) handleFileUpload(file, (url) => setSliderForm(prev => ({ ...prev, mobileImage: url })));
                      }}
                    />
                  </label>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase text-neutral-300 mb-1">Button Text</label>
                  <input
                    type="text"
                    value={sliderForm.buttonText}
                    onChange={(e) => setSliderForm({ ...sliderForm, buttonText: e.target.value })}
                    placeholder="Explore Ventures"
                    className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-gold-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-neutral-300 mb-1">Button URL Destination</label>
                  <input
                    type="text"
                    value={sliderForm.buttonUrl}
                    onChange={(e) => setSliderForm({ ...sliderForm, buttonUrl: e.target.value })}
                    placeholder="/buy-a-property"
                    className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-gold-500"
                  />
                </div>
              </div>

              <div className="pt-2 flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="slideActive"
                  checked={sliderForm.active}
                  onChange={(e) => setSliderForm({ ...sliderForm, active: e.target.checked })}
                  className="rounded border-neutral-700 text-gold-500 focus:ring-gold-500"
                />
                <label htmlFor="slideActive" className="text-xs font-bold text-neutral-300">
                  Slide is active and visible on live homepage
                </label>
              </div>

              <div className="pt-4 border-t border-neutral-800 flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setSliderModalOpen(false)}
                  className="py-2.5 px-4 rounded-xl bg-neutral-800 text-xs font-bold text-neutral-300"
                >
                  Cancel
                </button>
                <button type="submit" className="py-2.5 px-6 rounded-xl gold-gradient-btn text-black font-extrabold text-xs shadow-lg">
                  {editingSliderId ? 'Save Changes' : 'Publish Slide'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* 6. TESTIMONIAL MODAL (ADD / EDIT) */}
      {/* ========================================================= */}
      {testimonialModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-neutral-900 border border-neutral-800 rounded-3xl max-w-xl w-full p-6 sm:p-8 my-8 shadow-2xl animate-fade-in max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-neutral-800">
              <h2 className="text-xl font-serif font-bold text-white">
                {editingTestimonialId ? 'Edit Client Review' : 'Add New Client Review'}
              </h2>
              <button onClick={() => setTestimonialModalOpen(false)} className="text-neutral-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveTestimonial} className="mt-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase text-neutral-300 mb-1">Client Full Name *</label>
                  <input
                    type="text"
                    required
                    value={testForm.name}
                    onChange={(e) => setTestForm({ ...testForm, name: e.target.value })}
                    placeholder="e.g. Vikramaditya Reddy"
                    className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-gold-500 font-bold"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-neutral-300 mb-1">Role / Designation *</label>
                  <input
                    type="text"
                    required
                    value={testForm.role}
                    onChange={(e) => setTestForm({ ...testForm, role: e.target.value })}
                    placeholder="e.g. NRI Investor (Dallas, USA)"
                    className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-gold-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase text-neutral-300 mb-1">Location / Corridor</label>
                  <input
                    type="text"
                    value={testForm.location}
                    onChange={(e) => setTestForm({ ...testForm, location: e.target.value })}
                    placeholder="e.g. Choutuppal RRR & NH-65 Belt"
                    className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-gold-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-neutral-300 mb-1">Property Type</label>
                  <input
                    type="text"
                    value={testForm.property}
                    onChange={(e) => setTestForm({ ...testForm, property: e.target.value })}
                    placeholder="e.g. Open Plot in HMDA Gated Layout"
                    className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-gold-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-neutral-300 mb-1">Client Review Quote *</label>
                <textarea
                  rows="4"
                  required
                  value={testForm.review}
                  onChange={(e) => setTestForm({ ...testForm, review: e.target.value })}
                  placeholder="Detailed feedback of advisory experience, title clearance, registration..."
                  className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-gold-500"
                />
              </div>

              <div className="pt-4 border-t border-neutral-800 flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setTestimonialModalOpen(false)}
                  className="py-2.5 px-4 rounded-xl bg-neutral-800 text-xs font-bold text-neutral-300"
                >
                  Cancel
                </button>
                <button type="submit" className="py-2.5 px-6 rounded-xl gold-gradient-btn text-black font-extrabold text-xs shadow-lg">
                  {editingTestimonialId ? 'Save Changes' : 'Publish Review'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
