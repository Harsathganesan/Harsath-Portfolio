import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  User, GraduationCap, Briefcase, Code, FolderGit, Lock, Save, Plus, Trash2, 
  Edit3, RotateCcw, AlertCircle, PlusCircle, CheckCircle, ExternalLink, Upload, Trophy, BadgeCheck, FileText, Download,
  Activity, Wifi, RefreshCw, Database, LayoutDashboard, BarChart3, TrendingUp, Zap, Inbox, Mail, MessageSquare, Key, Menu, X
} from 'lucide-react';
import { savePortfolioData, savePortfolioToDB, resetPortfolioData, checkBackendConnection, fetchContactMessages, deleteContactMessage } from '../data/db';

const AdminPanel = ({ data, onUpdate }) => {
  const navigate = useNavigate();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [passcode, setPasscode] = useState('');
  const [loginError, setLoginError] = useState('');
  const [activeTab, setActiveTab] = useState('overview');
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState('');
  const [errorAlert, setErrorAlert] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const selectTab = (tab) => {
    setActiveTab(tab);
    setMobileSidebarOpen(false);
    if (tab === 'messages') {
      loadMessages();
    }
  };

  // Passcode update state
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [passwordError, setPasswordError] = useState('');
  const [passwordSuccess, setPasswordSuccess] = useState('');

  // Database Connection Health state
  const [dbHealth, setDbHealth] = useState(null);
  const [isCheckingDb, setIsCheckingDb] = useState(false);
  const [showHealthModal, setShowHealthModal] = useState(false);

  // Active form state for editing
  const [profileForm, setProfileForm] = useState({
    name: data?.profile?.name || '',
    role: data?.profile?.role || '',
    tagline: data?.profile?.tagline || '',
    bio: data?.about?.bio || '',
    photo: data?.profile?.photo || '/harsath_photo.png',
    resumeUrl: data?.profile?.resumeUrl || '/G.Harsath Resume.pdf',
    resumeFileName: data?.profile?.resumeFileName || 'G.Harsath Resume.pdf',
    socials: {
      github: data?.profile?.socials?.github || '',
      linkedin: data?.profile?.socials?.linkedin || '',
      email: data?.profile?.socials?.email || '',
      phone: data?.profile?.socials?.phone || '',
      location: data?.profile?.socials?.location || ''
    }
  });

  // Sync state when data finishes loading asynchronously
  useEffect(() => {
    if (data && data.profile) {
      setProfileForm({
        name: data.profile.name || '',
        role: data.profile.role || '',
        tagline: data.profile.tagline || '',
        bio: data.about?.bio || '',
        photo: data.profile.photo || '/harsath_photo.png',
        resumeUrl: data.profile.resumeUrl || '/G.Harsath Resume.pdf',
        resumeFileName: data.profile.resumeFileName || 'G.Harsath Resume.pdf',
        socials: {
          github: data.profile.socials?.github || '',
          linkedin: data.profile.socials?.linkedin || '',
          email: data.profile.socials?.email || '',
          phone: data.profile.socials?.phone || '',
          location: data.profile.socials?.location || ''
        }
      });
      if (data.skills) setSkillsForm(data.skills);
    }
  }, [data]);
  const [skillsForm, setSkillsForm] = useState(data.skills || { frontend: [], backend: [], database: [], automation: [], tools: [], aiTools: [] });
  const [newSkillText, setNewSkillText] = useState({ frontend: '', backend: '', database: '', automation: '', tools: '', aiTools: '' });
  
  // Modal states for CRUD operations
  const [showEduModal, setShowEduModal] = useState(false);
  const [eduEditItem, setEduEditItem] = useState(null);
  const [eduForm, setEduForm] = useState({ degree: '', institution: '', period: '', grade: '' });

  const [showExpModal, setShowExpModal] = useState(false);
  const [expEditItem, setExpEditItem] = useState(null);
  const [expForm, setExpForm] = useState({ role: '', company: '', period: '', description: '' });

  const [showProjModal, setShowProjModal] = useState(false);
  const [projEditItem, setProjEditItem] = useState(null);
  const [projForm, setProjForm] = useState({ title: '', description: '', image: '', tagsInput: '', githubLink: '', liveLink: '' });

  const [showAwardModal, setShowAwardModal] = useState(false);
  const [awardEditItem, setAwardEditItem] = useState(null);
  const [awardForm, setAwardForm] = useState({ title: '', issuer: '', date: '', description: '' });

  const [showCertModal, setShowCertModal] = useState(false);
  const [certEditItem, setCertEditItem] = useState(null);
  const [certForm, setCertForm] = useState({ title: '', date: '', issuer: '', image: '' });

  // Messages state
  const [messages, setMessages] = useState([]);
  const [isLoadingMessages, setIsLoadingMessages] = useState(false);

  const loadMessages = async () => {
    setIsLoadingMessages(true);
    const msgs = await fetchContactMessages();
    setMessages(msgs || []);
    setIsLoadingMessages(false);
  };

  const handleDeleteMsg = async (msgId) => {
    if (window.confirm('Delete this message?')) {
      await deleteContactMessage(msgId);
      setMessages(prev => prev.filter(m => m._id !== msgId && m.id !== msgId));
      triggerSuccessAlert('Message deleted.');
    }
  };

  const handleCheckConnection = async () => {
    setIsCheckingDb(true);
    const health = await checkBackendConnection();
    setDbHealth(health);
    setIsCheckingDb(false);
    setShowHealthModal(true);
  };

  // Run silent initial health check & fetch messages when console is unlocked
  useEffect(() => {
    if (isAuthenticated) {
      checkBackendConnection().then(res => setDbHealth(res));
      loadMessages();
    }
  }, [isAuthenticated]);

  // Handle Login authentication
  const handleLogin = (e) => {
    e.preventDefault();
    const storedPasscode = localStorage.getItem('admin_passcode') || 'admin123';
    if (passcode === storedPasscode) {
      setIsAuthenticated(true);
      setLoginError('');
    } else {
      setLoginError('Invalid passcode! Please try again.');
    }
  };

  // Handle Changing Admin Passcode
  const handleChangePassword = (e) => {
    e.preventDefault();
    setPasswordError('');
    setPasswordSuccess('');

    const storedPasscode = localStorage.getItem('admin_passcode') || 'admin123';
    if (passwordForm.currentPassword !== storedPasscode) {
      setPasswordError('Current passcode is incorrect.');
      return;
    }
    if (passwordForm.newPassword.length < 4) {
      setPasswordError('New passcode must be at least 4 characters long.');
      return;
    }
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setPasswordError('New passcode and confirmation do not match.');
      return;
    }

    localStorage.setItem('admin_passcode', passwordForm.newPassword);
    setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    setPasswordSuccess('Passcode updated successfully!');
    triggerSuccessAlert('Admin passcode changed successfully!');
  };

  const triggerSuccessAlert = (msg) => {
    setErrorAlert('');
    setSavedSuccess(msg);
    setTimeout(() => setSavedSuccess(''), 3500);
  };

  const triggerErrorAlert = (msg) => {
    setSavedSuccess('');
    setErrorAlert(msg);
    setTimeout(() => setErrorAlert(''), 4000);
  };

  const handleSaveAllToDB = async () => {
    setIsSaving(true);
    try {
      const { bio, ...profileDataOnly } = profileForm;
      const fullPayload = {
        ...data,
        profile: {
          ...(data.profile || {}),
          ...profileDataOnly,
          socials: {
            ...(data.profile?.socials || {}),
            ...(profileForm.socials || {}),
          },
        },
        about: {
          ...(data.about || {}),
          bio: bio ?? data.about?.bio ?? '',
          education: data.about?.education || [],
          experience: data.about?.experience || [],
        },
        skills: {
          frontend: skillsForm.frontend || [],
          backend: skillsForm.backend || [],
          database: skillsForm.database || [],
          automation: skillsForm.automation || [],
          tools: skillsForm.tools || [],
          aiTools: skillsForm.aiTools || [],
        },
        projects: data.projects || [],
        certificates: data.certificates || [],
        awards: data.awards || [],
      };
      const saved = await savePortfolioToDB(fullPayload);
      onUpdate(saved);
      const health = await checkBackendConnection();
      setDbHealth(health);
      triggerSuccessAlert(
        health?.status === 'online'
          ? 'Saved to MongoDB Atlas & Live Site!'
          : 'Saved to Local DB & Live Site!'
      );
    } catch (err) {
      triggerErrorAlert('Save failed: ' + (err?.message || 'Unknown error'));
    } finally {
      setIsSaving(false);
    }
  };

  // Profile management
  const handleProfileChange = (e) => {
    const { name, value } = e.target;
    if (name.startsWith('socials.')) {
      const socialKey = name.split('.')[1];
      setProfileForm(prev => ({
        ...prev,
        socials: {
          ...(prev?.socials || {}),
          [socialKey]: value
        }
      }));
    } else {
      setProfileForm(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleProfilePhotoUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 1024 * 1024) {
        alert("Image is too large! Please choose an image smaller than 1MB to avoid LocalStorage limits.");
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setProfileForm(prev => ({ ...prev, photo: reader.result }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleResumeFileUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        alert("PDF is too large! Please choose a file smaller than 5MB.");
        return;
      }
      const reader = new FileReader();
      reader.onloadend = async () => {
        const nextResumeUrl = reader.result;
        const nextFileName = file.name;
        setProfileForm(prev => ({
          ...prev,
          resumeUrl: nextResumeUrl,
          resumeFileName: nextFileName
        }));
        const updated = {
          ...data,
          profile: {
            ...(data.profile || {}),
            resumeUrl: nextResumeUrl,
            resumeFileName: nextFileName
          }
        };
        const saved = await savePortfolioToDB(updated);
        onUpdate(saved);
        triggerSuccessAlert(`Resume "${nextFileName}" uploaded & saved to DB!`);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleProjectPhotoUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 1024 * 1024) {
        alert("Image is too large! Please choose an image smaller than 1MB to avoid LocalStorage limits.");
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setProjForm(prev => ({ ...prev, image: reader.result }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();

    const formatSocialUrl = (url) => {
      if (!url || !url.trim()) return '';
      const trimmed = url.trim();
      if (!trimmed.startsWith('http://') && !trimmed.startsWith('https://') && !trimmed.startsWith('mailto:')) {
        return `https://${trimmed}`;
      }
      return trimmed;
    };

    const { bio, ...profileDataOnly } = profileForm;

    const cleanedProfile = {
      ...profileDataOnly,
      socials: {
        ...(profileForm.socials || {}),
        github: formatSocialUrl(profileForm.socials?.github),
        linkedin: formatSocialUrl(profileForm.socials?.linkedin),
        email: profileForm.socials?.email?.trim() || '',
        phone: profileForm.socials?.phone?.trim() || '',
        location: profileForm.socials?.location?.trim() || ''
      }
    };

    const updated = {
      ...data,
      profile: cleanedProfile,
      about: {
        ...(data.about || {}),
        bio: bio || ''
      }
    };
    const saved = await savePortfolioData(updated);
    onUpdate(saved);
    triggerSuccessAlert('Profile details updated & saved to DB!');
  };

  // Education management
  const openEduModal = (item = null) => {
    if (item) {
      setEduEditItem(item);
      setEduForm({ ...item });
    } else {
      setEduEditItem(null);
      setEduForm({ degree: '', institution: '', period: '', grade: '' });
    }
    setShowEduModal(true);
  };

  const handleSaveEdu = async (e) => {
    e.preventDefault();
    const currentEdu = data.about?.education || [];
    const editId = eduEditItem?.id || eduEditItem?._id;
    let updatedEdu;
    if (eduEditItem) {
      updatedEdu = currentEdu.map(item => (item.id || item._id) === editId ? { ...eduForm, id: editId } : item);
    } else {
      const newItem = { ...eduForm, id: `edu-${Date.now()}` };
      updatedEdu = [...currentEdu, newItem];
    }

    const updated = {
      ...data,
      about: { ...(data.about || {}), education: updatedEdu }
    };
    const saved = await savePortfolioToDB(updated);
    onUpdate(saved);
    setShowEduModal(false);
    triggerSuccessAlert(eduEditItem ? 'Education item updated in DB!' : 'Education item added to DB!');
  };

  const handleDeleteEdu = async (id) => {
    if (window.confirm('Are you sure you want to delete this education record?')) {
      const currentEdu = data.about?.education || [];
      const updatedEdu = currentEdu.filter(item => (item.id || item._id) !== id);
      const updated = {
        ...data,
        about: { ...(data.about || {}), education: updatedEdu }
      };
      const saved = await savePortfolioToDB(updated);
      onUpdate(saved);
      triggerSuccessAlert('Education item deleted from DB.');
    }
  };

  // Experience management
  const openExpModal = (item = null) => {
    if (item) {
      setExpEditItem(item);
      setExpForm({ ...item });
    } else {
      setExpEditItem(null);
      setExpForm({ role: '', company: '', period: '', description: '' });
    }
    setShowExpModal(true);
  };

  const handleSaveExp = async (e) => {
    e.preventDefault();
    const currentExp = data.about?.experience || [];
    const editId = expEditItem?.id || expEditItem?._id;
    let updatedExp;
    if (expEditItem) {
      updatedExp = currentExp.map(item => (item.id || item._id) === editId ? { ...expForm, id: editId } : item);
    } else {
      const newItem = { ...expForm, id: `exp-${Date.now()}` };
      updatedExp = [...currentExp, newItem];
    }

    const updated = {
      ...data,
      about: { ...(data.about || {}), experience: updatedExp }
    };
    const saved = await savePortfolioToDB(updated);
    onUpdate(saved);
    setShowExpModal(false);
    triggerSuccessAlert(expEditItem ? 'Experience item updated in DB!' : 'Experience item added to DB!');
  };

  const handleDeleteExp = async (id) => {
    if (window.confirm('Are you sure you want to delete this experience record?')) {
      const currentExp = data.about?.experience || [];
      const updatedExp = currentExp.filter(item => (item.id || item._id) !== id);
      const updated = {
        ...data,
        about: { ...(data.about || {}), experience: updatedExp }
      };
      const saved = await savePortfolioToDB(updated);
      onUpdate(saved);
      triggerSuccessAlert('Experience item deleted from DB.');
    }
  };

  // Skills management
  const handleAddSkillTag = async (category) => {
    const text = (newSkillText[category] || '').trim();
    if (!text) return;

    const categoryList = skillsForm[category] || [];
    if (categoryList.includes(text)) {
      alert('Skill tag already exists in this category!');
      return;
    }

    const updatedSkills = {
      ...skillsForm,
      [category]: [...categoryList, text]
    };
    setSkillsForm(updatedSkills);
    setNewSkillText(prev => ({ ...prev, [category]: '' }));

    const updated = { ...data, skills: updatedSkills };
    const saved = await savePortfolioData(updated);
    onUpdate(saved);
    triggerSuccessAlert(`Added "${text}" tag!`);
  };

  const handleRemoveSkillTag = async (category, tagIndex) => {
    const categoryList = skillsForm[category] || [];
    const updatedSkills = {
      ...skillsForm,
      [category]: categoryList.filter((_, idx) => idx !== tagIndex)
    };
    setSkillsForm(updatedSkills);

    const updated = { ...data, skills: updatedSkills };
    const saved = await savePortfolioData(updated);
    onUpdate(saved);
    triggerSuccessAlert('Skill tag removed.');
  };

  // Projects management
  const openProjModal = (item = null) => {
    if (item) {
      setProjEditItem(item);
      setProjForm({
        ...item,
        tagsInput: item.tags ? item.tags.join(', ') : ''
      });
    } else {
      setProjEditItem(null);
      setProjForm({ title: '', description: '', image: '', tagsInput: '', githubLink: '', liveLink: '' });
    }
    setShowProjModal(true);
  };

  const handleSaveProj = async (e) => {
    e.preventDefault();
    let updatedProj = [...(data.projects || [])];
    const parsedTags = projForm.tagsInput.split(',').map(tag => tag.trim()).filter(tag => tag !== '');

    const finalProjItem = {
      title: projForm.title,
      description: projForm.description,
      image: projForm.image,
      tags: parsedTags,
      githubLink: projForm.githubLink,
      liveLink: projForm.liveLink
    };

    if (projEditItem) {
      const editId = projEditItem.id || projEditItem._id;
      updatedProj = updatedProj.map(item => (item.id || item._id) === editId ? { ...finalProjItem, id: editId } : item);
    } else {
      const newItem = { ...finalProjItem, id: `proj-${Date.now()}` };
      updatedProj.push(newItem);
    }

    const updated = {
      ...data,
      projects: updatedProj
    };
    const saved = await savePortfolioData(updated);
    onUpdate(saved);
    setShowProjModal(false);
    triggerSuccessAlert(projEditItem ? 'Project details updated in DB!' : 'New project added to DB!');
  };

  const handleDeleteProj = async (id) => {
    if (window.confirm('Are you sure you want to delete this project?')) {
      const updatedProj = (data.projects || []).filter(item => (item.id || item._id) !== id);
      const updated = {
        ...data,
        projects: updatedProj
      };
      const saved = await savePortfolioData(updated);
      onUpdate(saved);
      triggerSuccessAlert('Project removed from DB.');
    }
  };

  // Awards management
  const openAwardModal = (item = null) => {
    if (item) {
      setAwardEditItem(item);
      setAwardForm({ ...item });
    } else {
      setAwardEditItem(null);
      setAwardForm({ title: '', issuer: '', date: '', description: '' });
    }
    setShowAwardModal(true);
  };

  const handleSaveAward = async (e) => {
    e.preventDefault();
    let updatedAward = data.awards ? [...data.awards] : [];
    if (awardEditItem) {
      const editId = awardEditItem.id || awardEditItem._id;
      updatedAward = updatedAward.map(item => (item.id || item._id) === editId ? { ...awardForm, id: editId } : item);
    } else {
      const newItem = { ...awardForm, id: `award-${Date.now()}` };
      updatedAward.push(newItem);
    }

    const updated = {
      ...data,
      awards: updatedAward
    };
    const saved = await savePortfolioData(updated);
    onUpdate(saved);
    setShowAwardModal(false);
    triggerSuccessAlert(awardEditItem ? 'Award entry updated in DB!' : 'Award entry added to DB!');
  };

  const handleDeleteAward = async (id) => {
    if (window.confirm('Are you sure you want to delete this award record?')) {
      const updatedAward = (data.awards || []).filter(item => (item.id || item._id) !== id);
      const updated = {
        ...data,
        awards: updatedAward
      };
      const saved = await savePortfolioData(updated);
      onUpdate(saved);
      triggerSuccessAlert('Award entry deleted from DB.');
    }
  };

  // Certificates management
  const openCertModal = (item = null) => {
    if (item) {
      setCertEditItem(item);
      setCertForm({
        title: item.title || '',
        date: item.date || '',
        issuer: item.issuer || '',
        image: item.image || ''
      });
    } else {
      setCertEditItem(null);
      setCertForm({ title: '', date: '', issuer: '', image: '' });
    }
    setShowCertModal(true);
  };

  const handleCertImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 1024 * 1024) {
        alert("Image is too large! Please choose an image smaller than 1MB.");
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setCertForm(prev => ({ ...prev, image: reader.result }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSaveCert = async (e) => {
    e.preventDefault();
    let updatedCerts = data.certificates ? [...data.certificates] : [];
    if (certEditItem) {
      const editId = certEditItem.id || certEditItem._id;
      updatedCerts = updatedCerts.map(item => (item.id || item._id) === editId ? { ...certForm, id: editId } : item);
    } else {
      const newItem = { ...certForm, id: `cert-${Date.now()}` };
      updatedCerts.push(newItem);
    }

    const updated = {
      ...data,
      certificates: updatedCerts
    };
    const saved = await savePortfolioData(updated);
    onUpdate(saved);
    setShowCertModal(false);
    triggerSuccessAlert(certEditItem ? 'Certificate updated in DB!' : 'Certificate added to DB!');
  };

  const handleDeleteCert = async (id) => {
    if (window.confirm('Are you sure you want to delete this certificate?')) {
      const updatedCerts = (data.certificates || []).filter(item => (item.id || item._id) !== id);
      const updated = {
        ...data,
        certificates: updatedCerts
      };
      const saved = await savePortfolioData(updated);
      onUpdate(saved);
      triggerSuccessAlert('Certificate deleted from DB.');
    }
  };

  // Database Reset
  const handleResetDb = async () => {
    if (window.confirm('CAUTION: This will erase all custom edits and reset the portfolio database back to default seed entries. Do you wish to proceed?')) {
      const seeded = await resetPortfolioData();
      setProfileForm({
        ...seeded.profile,
        bio: seeded.about?.bio || '',
        socials: { ...(seeded.profile?.socials || {}) }
      });
      setSkillsForm({ ...seeded.skills });
      onUpdate(seeded);
      triggerSuccessAlert('Portfolio database was reset successfully!');
    }
  };

  // Handle Forgot Passcode (Reset to default admin123)
  const handleForgotPasscode = () => {
    if (window.confirm('Reset admin passcode back to default ("admin123")?')) {
      localStorage.removeItem('admin_passcode');
      setPasscode('admin123');
      setLoginError('');
      alert('Admin passcode has been reset to default: admin123');
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="admin-login-overlay container">
        <div className="admin-login-card glass-card">
          <div className="admin-login-header">
            <Lock size={44} style={{ margin: '0 auto 1rem auto', display: 'block' }} />
            <h2>Admin Console Access</h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: '0.5rem' }}>
              Please authenticate to edit your portfolio contents.
            </p>
          </div>

          <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div className="form-group" style={{ textAlign: 'left' }}>
              <label className="form-label">Passcode</label>
              <input 
                type="password" 
                value={passcode} 
                onChange={(e) => setPasscode(e.target.value)} 
                className="form-input" 
                placeholder="Enter admin passcode (Default: admin123)"
                required
              />
            </div>
            
            {loginError && (
              <div style={{ color: '#ef4444', fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '0.4rem', justifyContent: 'center' }}>
                <AlertCircle size={14} /> {loginError}
              </div>
            )}

            <button type="submit" className="btn btn-primary" style={{ justifyContent: 'center' }}>
              Unlock Console
            </button>

            <button 
              type="button" 
              onClick={handleForgotPasscode}
              style={{
                background: 'none',
                border: 'none',
                color: 'var(--accent-primary)',
                fontSize: '0.82rem',
                cursor: 'pointer',
                marginTop: '0.25rem',
                textDecoration: 'underline',
                opacity: 0.85
              }}
            >
              🔑 Forgot Passcode? Reset to default (admin123)
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-fullscreen-layout">
      {mobileSidebarOpen && (
        <div
          className="admin-mobile-backdrop"
          onClick={() => setMobileSidebarOpen(false)}
        />
      )}

      {/* EXECUTIVE DASHBOARD SIDEBAR */}
      <aside className={`admin-full-sidebar ${mobileSidebarOpen ? 'mobile-open' : ''}`}>
        {/* Brand Console Badge */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.75rem', paddingBottom: '1.25rem', borderBottom: '1px solid var(--border-glass)', marginBottom: '1.25rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div style={{ width: '42px', height: '42px', borderRadius: '12px', background: 'linear-gradient(135deg, var(--accent-primary) 0%, var(--accent-secondary) 100%)', display: 'flex', justifyContent: 'center', alignItems: 'center', color: '#09090b', fontWeight: 'bold' }}>
              <LayoutDashboard size={22} />
            </div>
            <div>
              <h3 style={{ margin: 0, fontSize: '1.05rem', color: 'var(--text-primary)', fontWeight: 700 }}>Harsath Console</h3>
              <span style={{ fontSize: '0.75rem', color: 'var(--accent-emerald)', display: 'flex', alignItems: 'center', gap: '0.3rem', marginTop: '0.1rem' }}>
                <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#10b981', display: 'inline-block' }}></span> Admin Executive
              </span>
            </div>
          </div>
          <button
            type="button"
            className="admin-mobile-close-btn"
            onClick={() => setMobileSidebarOpen(false)}
            aria-label="Close sidebar"
          >
            <X size={18} />
          </button>
        </div>

        {/* Navigation Tab Links */}
        <div className="admin-sidebar-nav">
          <button className={`admin-sidebar-btn ${activeTab === 'overview' ? 'active' : ''}`} onClick={() => selectTab('overview')}>
            <LayoutDashboard size={18} /> Dashboard Overview
          </button>
          <button className={`admin-sidebar-btn ${activeTab === 'profile' ? 'active' : ''}`} onClick={() => selectTab('profile')}>
            <User size={18} /> Profile Info
          </button>
          <button className={`admin-sidebar-btn ${activeTab === 'resume' ? 'active' : ''}`} onClick={() => selectTab('resume')}>
            <FileText size={18} /> Resume PDF
          </button>
          <button className={`admin-sidebar-btn ${activeTab === 'education' ? 'active' : ''}`} onClick={() => selectTab('education')}>
            <GraduationCap size={18} /> Education
          </button>
          <button className={`admin-sidebar-btn ${activeTab === 'experience' ? 'active' : ''}`} onClick={() => selectTab('experience')}>
            <Briefcase size={18} /> Experience
          </button>
          <button className={`admin-sidebar-btn ${activeTab === 'skills' ? 'active' : ''}`} onClick={() => selectTab('skills')}>
            <Code size={18} /> Skills Badge
          </button>
          <button className={`admin-sidebar-btn ${activeTab === 'projects' ? 'active' : ''}`} onClick={() => selectTab('projects')}>
            <FolderGit size={18} /> Projects
          </button>
          <button className={`admin-sidebar-btn ${activeTab === 'certificates' ? 'active' : ''}`} onClick={() => selectTab('certificates')}>
            <BadgeCheck size={18} /> Certificates
          </button>
          <button className={`admin-sidebar-btn ${activeTab === 'awards' ? 'active' : ''}`} onClick={() => selectTab('awards')}>
            <Trophy size={18} /> Awards
          </button>
          <button className={`admin-sidebar-btn ${activeTab === 'messages' ? 'active' : ''}`} onClick={() => selectTab('messages')}>
            <Inbox size={18} /> Messages Inbox {messages.length > 0 && <span style={{ background: 'var(--accent-primary)', color: '#09090b', fontWeight: 700, fontSize: '0.7rem', padding: '0.1rem 0.45rem', borderRadius: '10px', marginLeft: 'auto' }}>{messages.length}</span>}
          </button>
          <button className={`admin-sidebar-btn ${activeTab === 'security' ? 'active' : ''}`} onClick={() => selectTab('security')}>
            <Key size={18} /> Change Password
          </button>
        </div>

        {/* Sidebar Footer Controls */}
        <div style={{ borderTop: '1px solid var(--border-glass)', paddingTop: '1rem', display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
          <button 
            type="button" 
            className="admin-sidebar-btn" 
            onClick={() => { setMobileSidebarOpen(false); handleCheckConnection(); }} 
            disabled={isCheckingDb}
            style={{ color: 'var(--accent-primary)', border: '1px solid rgba(245, 158, 11, 0.25)', background: 'rgba(245, 158, 11, 0.08)' }}
          >
            <Activity size={16} /> {isCheckingDb ? 'Pinging DB...' : 'Test Connection'}
          </button>

          <button 
            type="button" 
            className="admin-sidebar-btn" 
            onClick={() => { setMobileSidebarOpen(false); handleResetDb(); }} 
            style={{ color: '#ef4444', border: '1px solid rgba(239, 68, 68, 0.2)', background: 'rgba(239, 68, 68, 0.06)' }}
          >
            <RotateCcw size={16} /> Reset Database
          </button>
        </div>
      </aside>

      {/* RIGHT MAIN WORKSTATION CANVAS */}
      <main className="admin-full-main">
        {/* Top Navigation & Status Bar */}
        <header className="admin-top-bar">
          <div className="admin-top-left">
            <button
              type="button"
              className="admin-mobile-menu-btn"
              onClick={() => setMobileSidebarOpen(true)}
              aria-label="Open admin menu"
            >
              <Menu size={20} />
            </button>
            <h2 className="admin-top-title">
              {activeTab === 'overview' && 'Executive Overview'}
              {activeTab === 'profile' && 'Personal Identity & Profile'}
              {activeTab === 'resume' && 'Resume PDF Manager'}
              {activeTab === 'education' && 'Education & Qualifications'}
              {activeTab === 'experience' && 'Work Experience Timeline'}
              {activeTab === 'skills' && 'Skills Directory'}
              {activeTab === 'projects' && 'Projects Portfolio'}
              {activeTab === 'certificates' && 'Certificates & Credentials'}
              {activeTab === 'awards' && 'Honors & Achievements'}
              {activeTab === 'messages' && 'Contact Form Messages Inbox'}
              {activeTab === 'security' && 'Security & Passcode Settings'}
            </h2>

            {dbHealth && (
              <span 
                className="admin-badge-tag" 
                style={{ 
                  background: dbHealth.status === 'online' ? 'rgba(16, 185, 129, 0.12)' : dbHealth.status === 'local' ? 'rgba(245, 158, 11, 0.12)' : 'rgba(239, 68, 68, 0.12)',
                  borderColor: dbHealth.status === 'online' ? 'rgba(16, 185, 129, 0.3)' : dbHealth.status === 'local' ? 'rgba(245, 158, 11, 0.3)' : 'rgba(239, 68, 68, 0.3)',
                  color: dbHealth.status === 'online' ? '#10b981' : dbHealth.status === 'local' ? '#d97706' : '#ef4444',
                  fontSize: '0.82rem',
                  padding: '0.35rem 0.85rem'
                }}
              >
                {dbHealth.status === 'online' ? '🟢 MongoDB Atlas Live' : dbHealth.status === 'local' ? '🟡 Local Server Live' : '🔴 Offline Cache'} ({dbHealth.responseTime})
              </span>
            )}
          </div>

          <div className="admin-top-actions">
            <button
              type="button"
              className="btn btn-primary"
              onClick={handleSaveAllToDB}
              disabled={isSaving}
              style={{ padding: '0.5rem 1rem', fontSize: '0.84rem' }}
            >
              <Save size={15} /> {isSaving ? 'Saving...' : 'Save to DB'}
            </button>

            <button 
              type="button" 
              className="btn btn-secondary"
              onClick={() => navigate('/')}
              style={{ padding: '0.5rem 0.95rem', fontSize: '0.84rem' }}
            >
              Exit ✖
            </button>
          </div>
        </header>

        {/* Workstation Content View */}
        <div className="admin-workstation-content">
          {/* DASHBOARD OVERVIEW TAB */}
          {activeTab === 'overview' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
              <div className="admin-section-header" style={{ marginBottom: '0.5rem' }}>
                <div>
                  <h3>Executive Dashboard Overview</h3>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', margin: '0.25rem 0 0 0' }}>
                    Welcome back, {data.profile.name}! Here is a real-time overview of your portfolio metrics and database health.
                  </p>
                </div>
              </div>

              {/* Stat Widgets Grid */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.25rem' }}>
                {/* Stat 1: Projects */}
                <div 
                  className="glass-card" 
                  onClick={() => setActiveTab('projects')}
                  style={{ padding: '1.25rem', borderRadius: '14px', cursor: 'pointer', border: '1px solid var(--border-glass)', transition: 'all 0.2s ease' }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', fontWeight: 500 }}>Live Projects</span>
                    <div style={{ width: '36px', height: '36px', borderRadius: '8px', background: 'rgba(2, 132, 199, 0.1)', color: '#0284c7', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <FolderGit size={20} />
                    </div>
                  </div>
                  <h3 style={{ fontSize: '1.8rem', margin: '0.75rem 0 0.25rem 0', color: 'var(--text-primary)' }}>{data.projects ? data.projects.length : 0}</h3>
                  <span style={{ fontSize: '0.78rem', color: '#0284c7', fontWeight: 500 }}>Click to manage projects →</span>
                </div>

                {/* Stat 2: Skills Badges */}
                <div 
                  className="glass-card" 
                  onClick={() => setActiveTab('skills')}
                  style={{ padding: '1.25rem', borderRadius: '14px', cursor: 'pointer', border: '1px solid var(--border-glass)', transition: 'all 0.2s ease' }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', fontWeight: 500 }}>Skill Badges</span>
                    <div style={{ width: '36px', height: '36px', borderRadius: '8px', background: 'rgba(249, 115, 22, 0.14)', color: 'var(--accent-secondary)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <Code size={20} />
                    </div>
                  </div>
                  <h3 style={{ fontSize: '1.8rem', margin: '0.75rem 0 0.25rem 0', color: 'var(--text-primary)' }}>
                    {Object.values(skillsForm).reduce((acc, curr) => acc + (Array.isArray(curr) ? curr.length : 0), 0)}
                  </h3>
                  <span style={{ fontSize: '0.78rem', color: 'var(--accent-secondary)', fontWeight: 500 }}>Click to manage skills →</span>
                </div>

                {/* Stat 3: Education & Career */}
                <div 
                  className="glass-card" 
                  onClick={() => setActiveTab('education')}
                  style={{ padding: '1.25rem', borderRadius: '14px', cursor: 'pointer', border: '1px solid var(--border-glass)', transition: 'all 0.2s ease' }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', fontWeight: 500 }}>Career Records</span>
                    <div style={{ width: '36px', height: '36px', borderRadius: '8px', background: 'rgba(16, 185, 129, 0.1)', color: '#10b981', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <GraduationCap size={20} />
                    </div>
                  </div>
                  <h3 style={{ fontSize: '1.8rem', margin: '0.75rem 0 0.25rem 0', color: 'var(--text-primary)' }}>
                    {(data.about?.education?.length || 0) + (data.about?.experience?.length || 0)}
                  </h3>
                  <span style={{ fontSize: '0.78rem', color: '#10b981', fontWeight: 500 }}>Click to view timeline →</span>
                </div>

                {/* Stat 4: Contact Messages */}
                <div 
                  className="glass-card" 
                  onClick={() => { setActiveTab('messages'); loadMessages(); }}
                  style={{ padding: '1.25rem', borderRadius: '14px', cursor: 'pointer', border: '1px solid var(--border-glass)', transition: 'all 0.2s ease' }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', fontWeight: 500 }}>Messages Inbox</span>
                    <div style={{ width: '36px', height: '36px', borderRadius: '8px', background: 'rgba(245, 158, 11, 0.1)', color: '#f59e0b', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <Inbox size={20} />
                    </div>
                  </div>
                  <h3 style={{ fontSize: '1.8rem', margin: '0.75rem 0 0.25rem 0', color: 'var(--text-primary)' }}>{messages.length}</h3>
                  <span style={{ fontSize: '0.78rem', color: '#f59e0b', fontWeight: 500 }}>Click to read messages →</span>
                </div>

                {/* Stat 5: Database Status */}
                <div 
                  className="glass-card" 
                  onClick={handleCheckConnection}
                  style={{ padding: '1.25rem', borderRadius: '14px', cursor: 'pointer', border: '1px solid var(--border-glass)', transition: 'all 0.2s ease' }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', fontWeight: 500 }}>Database Health</span>
                    <div style={{ width: '36px', height: '36px', borderRadius: '8px', background: 'rgba(225, 29, 72, 0.14)', color: 'var(--accent-pink)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <Database size={20} />
                    </div>
                  </div>
                  <h3 style={{ fontSize: '1.25rem', margin: '0.75rem 0 0.25rem 0', color: dbHealth?.status === 'online' ? '#10b981' : '#f59e0b', fontWeight: 700 }}>
                    {dbHealth?.status === 'online' ? 'MongoDB Atlas' : dbHealth?.status === 'local' ? 'Local JSON API' : 'Local Cache'}
                  </h3>
                  <span style={{ fontSize: '0.78rem', color: 'var(--accent-pink)', fontWeight: 500 }}>Click for health diagnostics →</span>
                </div>
              </div>

              {/* Middle Grid: Featured Projects & Quick Actions */}
              <div className="admin-dashboard-middle-grid">
                {/* Recent Projects List */}
                <div className="glass-card" style={{ padding: '1.5rem', borderRadius: '16px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
                    <h4 style={{ margin: 0, color: 'var(--text-primary)' }}>Featured Projects Overview</h4>
                    <button className="btn btn-secondary" onClick={() => setActiveTab('projects')} style={{ fontSize: '0.8rem', padding: '0.4rem 0.8rem' }}>View All</button>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                    {data.projects && data.projects.slice(0, 3).map((proj, idx) => (
                      <div key={idx} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.85rem 1rem', background: 'var(--bg-glass)', borderRadius: '10px', border: '1px solid var(--border-glass)' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
                          <img src={proj.image} alt={proj.title} style={{ width: '40px', height: '40px', borderRadius: '8px', objectFit: 'cover' }} />
                          <div>
                            <h5 style={{ margin: 0, fontSize: '0.95rem', color: 'var(--text-primary)' }}>{proj.title}</h5>
                            <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>{proj.tags?.slice(0, 2).join(' • ')}</span>
                          </div>
                        </div>
                        <button className="btn-icon-edit" onClick={() => openProjModal(proj)} title="Edit"><Edit3 size={15} /></button>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Quick Management Shortcuts */}
                <div className="glass-card" style={{ padding: '1.5rem', borderRadius: '16px', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  <h4 style={{ margin: 0, color: 'var(--text-primary)' }}>Quick Control Actions</h4>
                  
                  <button className="btn btn-primary" onClick={() => openProjModal()} style={{ justifyContent: 'center', padding: '0.75rem' }}>
                    <Plus size={16} /> Create New Project
                  </button>

                  <button className="btn btn-secondary" onClick={() => openEduModal()} style={{ justifyContent: 'center', padding: '0.75rem' }}>
                    <Plus size={16} /> Add Education Entry
                  </button>

                  <button className="btn btn-secondary" onClick={() => openExpModal()} style={{ justifyContent: 'center', padding: '0.75rem' }}>
                    <Plus size={16} /> Add Work Position
                  </button>

                  <button className="btn btn-secondary" onClick={() => openAwardModal()} style={{ justifyContent: 'center', padding: '0.75rem' }}>
                    <Plus size={16} /> Add Honor / Award
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* PROFILE TAB */}
          {activeTab === 'profile' && (
            <form onSubmit={handleSaveProfile} className="admin-fields-grid">
              <div className="admin-section-header">
                <h3>Personal Identity</h3>
                <button type="submit" className="btn btn-primary btn-signout">
                  <Save size={16} /> Save Changes
                </button>
              </div>

              <div className="admin-fields-row">
                <div className="form-group">
                  <label className="form-label">Full Name</label>
                  <input type="text" name="name" value={profileForm.name} onChange={handleProfileChange} className="form-input" required />
                </div>
                <div className="form-group">
                  <label className="form-label">Professional Role</label>
                  <input type="text" name="role" value={profileForm.role} onChange={handleProfileChange} className="form-input" required />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Tagline Summary</label>
                <input type="text" name="tagline" value={profileForm.tagline} onChange={handleProfileChange} className="form-input" required />
              </div>

              <div className="form-group">
                <label className="form-label">About Me / Bio Summary</label>
                <textarea 
                  name="bio" 
                  value={profileForm.bio} 
                  onChange={handleProfileChange} 
                  className="form-textarea" 
                  rows={3}
                  placeholder="Enter your brief biography..."
                />
              </div>

              <div className="admin-fields-row">
                <div className="form-group">
                  <label className="form-label">Avatar / Photo URL</label>
                  <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
                    <input 
                      type="text" 
                      name="photo" 
                      value={profileForm.photo} 
                      onChange={handleProfileChange} 
                      className="form-input" 
                      style={{ flexGrow: 1 }}
                      placeholder="Enter image URL or select from PC"
                    />
                    <input 
                      type="file" 
                      accept="image/*" 
                      id="profile-photo-file" 
                      onChange={handleProfilePhotoUpload} 
                      style={{ display: 'none' }}
                    />
                    <label htmlFor="profile-photo-file" className="btn btn-secondary" style={{ cursor: 'pointer', whiteSpace: 'nowrap', padding: '0.7rem 1.2rem', borderRadius: '8px' }}>
                      <Upload size={16} /> Choose File
                    </label>
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Resume PDF Link</label>
                  <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
                    <input 
                      type="text" 
                      name="resumeUrl" 
                      value={profileForm.resumeUrl || ''} 
                      onChange={handleProfileChange} 
                      className="form-input" 
                      style={{ flexGrow: 1 }}
                      placeholder="Enter PDF URL or select from PC"
                    />
                    <input 
                      type="file" 
                      accept=".pdf,application/pdf" 
                      id="profile-resume-file" 
                      onChange={handleResumeFileUpload} 
                      style={{ display: 'none' }}
                    />
                    <label htmlFor="profile-resume-file" className="btn btn-secondary" style={{ cursor: 'pointer', whiteSpace: 'nowrap', padding: '0.7rem 1.2rem', borderRadius: '8px' }}>
                      <Upload size={16} /> Choose PDF
                    </label>
                  </div>
                </div>
              </div>

              <div className="admin-section-header" style={{ marginTop: '1.5rem', marginBottom: '1rem', borderBottom: '1px solid var(--border-glass)' }}>
                <h4 style={{ color: 'var(--text-secondary)' }}>Contact & Social Handles</h4>
              </div>

              <div className="admin-fields-row">
                <div className="form-group">
                  <label className="form-label">GitHub Link</label>
                  <input type="text" name="socials.github" value={profileForm.socials?.github || ''} onChange={handleProfileChange} className="form-input" placeholder="e.g. github.com/username or https://github.com/username" />
                </div>
                <div className="form-group">
                  <label className="form-label">LinkedIn Link</label>
                  <input type="text" name="socials.linkedin" value={profileForm.socials?.linkedin || ''} onChange={handleProfileChange} className="form-input" placeholder="e.g. linkedin.com/in/username or https://linkedin.com/in/username" />
                </div>
              </div>

              <div className="admin-fields-row">
                <div className="form-group">
                  <label className="form-label">Primary Contact Email</label>
                  <input type="email" name="socials.email" value={profileForm.socials?.email || ''} onChange={handleProfileChange} className="form-input" placeholder="e.g. harsath137@gmail.com" />
                </div>
                <div className="form-group">
                  <label className="form-label">Phone / WhatsApp Number</label>
                  <input type="text" name="socials.phone" value={profileForm.socials?.phone || ''} onChange={handleProfileChange} className="form-input" placeholder="e.g. +91 6382245266" />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Location / Address</label>
                <input type="text" name="socials.location" value={profileForm.socials?.location || ''} onChange={handleProfileChange} className="form-input" placeholder="e.g. Pudukkottai, Tamil Nadu, India" />
              </div>
            </form>
          )}

          {/* RESUME TAB */}
          {activeTab === 'resume' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              <div className="admin-section-header">
                <h3>Resume PDF Manager</h3>
                <button type="button" className="btn btn-primary btn-signout" onClick={handleSaveAllToDB} disabled={isSaving}>
                  <Save size={15} /> {isSaving ? 'Saving...' : 'Save Resume to DB'}
                </button>
              </div>

              <div style={{
                background: 'var(--bg-glass)',
                border: '1px dashed var(--border-glass-active)',
                borderRadius: '16px',
                padding: '2rem',
                textAlign: 'center',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '1rem'
              }}>
                <div style={{
                  width: '56px',
                  height: '56px',
                  borderRadius: '14px',
                  background: 'rgba(245, 158, 11, 0.14)',
                  border: '1px solid rgba(245, 158, 11, 0.35)',
                  color: 'var(--accent-primary)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}>
                  <FileText size={28} />
                </div>

                <div>
                  <h4 style={{ margin: 0, color: 'var(--text-primary)' }}>Upload Resume (PDF)</h4>
                  <p style={{ margin: '0.35rem 0 0 0', fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                    Uploaded PDF automatically saves to DB and downloads from the Home page &quot;Download Resume&quot; button.
                  </p>
                </div>

                <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', justifyContent: 'center' }}>
                  <input
                    type="file"
                    accept=".pdf,application/pdf"
                    id="resume-tab-upload"
                    onChange={handleResumeFileUpload}
                    style={{ display: 'none' }}
                  />
                  <label htmlFor="resume-tab-upload" className="btn btn-primary" style={{ cursor: 'pointer', margin: 0 }}>
                    <Upload size={16} /> Upload New Resume PDF
                  </label>

                  {profileForm.resumeUrl && (
                    <a
                      href={profileForm.resumeUrl}
                      download={profileForm.resumeFileName || 'Resume.pdf'}
                      className="btn btn-secondary"
                    >
                      <Download size={16} /> Test Download
                    </a>
                  )}
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Active Resume File / URL</label>
                <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', flexWrap: 'wrap' }}>
                  <input
                    type="text"
                    name="resumeFileName"
                    value={profileForm.resumeFileName || ''}
                    onChange={handleProfileChange}
                    className="form-input"
                    style={{ flex: '1 1 220px' }}
                    placeholder="Download filename (e.g. G.Harsath_Resume.pdf)"
                  />
                  <input
                    type="text"
                    name="resumeUrl"
                    value={profileForm.resumeUrl?.startsWith('data:') ? 'Uploaded PDF (Base64 stored in DB)' : (profileForm.resumeUrl || '')}
                    onChange={handleProfileChange}
                    className="form-input"
                    style={{ flex: '2 1 320px' }}
                    readOnly={profileForm.resumeUrl?.startsWith('data:')}
                    placeholder="/G.Harsath Resume.pdf or https://..."
                  />
                </div>
              </div>
            </div>
          )}

          {/* EDUCATION TAB */}
          {activeTab === 'education' && (
            <div>
              <div className="admin-section-header">
                <h3>Education Timeline</h3>
                <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap' }}>
                  <button type="button" className="btn btn-secondary btn-signout" onClick={handleSaveAllToDB} disabled={isSaving}>
                    <Save size={15} /> {isSaving ? 'Saving...' : 'Save'}
                  </button>
                  <button className="btn btn-primary btn-signout" onClick={() => openEduModal()}>
                    <Plus size={16} /> Add Record
                  </button>
                </div>
              </div>

              <div className="admin-item-list">
                {data.about?.education && data.about.education.map(edu => (
                  <div key={edu.id || edu._id} className="admin-item-row">
                    <div className="admin-item-info">
                      <span className="admin-item-title">{edu.degree}</span>
                      <span className="admin-item-subtitle">{edu.institution} | {edu.period}</span>
                      <span style={{ fontSize: '0.8rem', color: 'var(--accent-primary)', fontWeight: 500 }}>{edu.grade}</span>
                    </div>
                    <div className="admin-item-actions">
                      <button className="btn-icon-edit" onClick={() => openEduModal(edu)} title="Edit"><Edit3 size={16} /></button>
                      <button className="btn-icon-danger" onClick={() => handleDeleteEdu(edu.id || edu._id)} title="Delete"><Trash2 size={16} /></button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* EXPERIENCE TAB */}
          {activeTab === 'experience' && (
            <div>
              <div className="admin-section-header">
                <h3>Work Experience</h3>
                <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap' }}>
                  <button type="button" className="btn btn-secondary btn-signout" onClick={handleSaveAllToDB} disabled={isSaving}>
                    <Save size={15} /> {isSaving ? 'Saving...' : 'Save'}
                  </button>
                  <button className="btn btn-primary btn-signout" onClick={() => openExpModal()}>
                    <Plus size={16} /> Add Position
                  </button>
                </div>
              </div>

              <div className="admin-item-list">
                {data.about?.experience && data.about.experience.map(exp => (
                  <div key={exp.id || exp._id} className="admin-item-row">
                    <div className="admin-item-info">
                      <span className="admin-item-title">{exp.role}</span>
                      <span className="admin-item-subtitle">{exp.company} | {exp.period}</span>
                    </div>
                    <div className="admin-item-actions">
                      <button className="btn-icon-edit" onClick={() => openExpModal(exp)} title="Edit"><Edit3 size={16} /></button>
                      <button className="btn-icon-danger" onClick={() => handleDeleteExp(exp.id || exp._id)} title="Delete"><Trash2 size={16} /></button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* SKILLS TAB */}
          {activeTab === 'skills' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
              <div className="admin-section-header" style={{ marginBottom: '0.5rem' }}>
                <h3>Skills Directory</h3>
                <button type="button" className="btn btn-primary btn-signout" onClick={handleSaveAllToDB} disabled={isSaving}>
                  <Save size={15} /> {isSaving ? 'Saving...' : 'Save Skills'}
                </button>
              </div>

              {[
                { key: 'frontend', label: 'Front End' },
                { key: 'backend', label: 'Back End' },
                { key: 'database', label: 'Database' },
                { key: 'automation', label: 'Automation' },
                { key: 'tools', label: 'Tools' },
                { key: 'aiTools', label: 'AI Tools' }
              ].map(({ key, label }) => (
                <div key={key} className="admin-badge-manager" style={{ background: 'var(--bg-glass)', padding: '1.25rem', borderRadius: '14px', border: '1px solid var(--border-glass)' }}>
                  <h4 style={{ color: 'var(--accent-primary)', fontSize: '1.1rem' }}>{label}</h4>
                  
                  <div className="admin-badge-input-row" style={{ marginTop: '0.75rem' }}>
                    <input 
                      type="text" 
                      placeholder={`Enter new skill for ${label} (e.g. Next.js)`} 
                      value={newSkillText[key] || ''} 
                      onChange={(e) => setNewSkillText(prev => ({ ...prev, [key]: e.target.value }))}
                      onKeyDown={(e) => { if (e.key === 'Enter') handleAddSkillTag(key); }}
                      className="form-input" 
                      style={{ flexGrow: 1 }}
                    />
                    <button type="button" className="btn btn-primary" onClick={() => handleAddSkillTag(key)}>
                      <PlusCircle size={16} /> Add Skill
                    </button>
                  </div>

                  <div className="admin-badges-container" style={{ marginTop: '1rem' }}>
                    {skillsForm[key] && skillsForm[key].map((skill, tagIndex) => (
                      <span key={tagIndex} className="admin-badge-tag">
                        {skill}
                        <button type="button" onClick={() => handleRemoveSkillTag(key, tagIndex)}>&times;</button>
                      </span>
                    ))}
                    {(!skillsForm[key] || skillsForm[key].length === 0) && (
                      <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>No skills added yet in this category.</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* PROJECTS TAB */}
          {activeTab === 'projects' && (
            <div>
              <div className="admin-section-header">
                <h3>Projects Directory</h3>
                <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap' }}>
                  <button type="button" className="btn btn-secondary btn-signout" onClick={handleSaveAllToDB} disabled={isSaving}>
                    <Save size={15} /> {isSaving ? 'Saving...' : 'Save'}
                  </button>
                  <button className="btn btn-primary btn-signout" onClick={() => openProjModal()}>
                    <Plus size={16} /> Create Project
                  </button>
                </div>
              </div>

              <div className="admin-item-list">
                {data.projects && data.projects.map(proj => (
                  <div key={proj.id || proj._id} className="admin-item-row">
                    <div className="admin-item-info">
                      <span className="admin-item-title">{proj.title}</span>
                      <span className="admin-item-subtitle" style={{ display: '-webkit-box', WebkitLineClamp: 1, WebkitBoxOrient: 'vertical', overflow: 'hidden', maxWidth: '400px' }}>
                        {proj.description}
                      </span>
                      <div style={{ display: 'flex', gap: '0.4rem', marginTop: '0.4rem' }}>
                        {proj.tags && proj.tags.map((t, i) => (
                          <span key={i} style={{ fontSize: '0.7rem', background: 'rgba(255,255,255,0.05)', padding: '0.1rem 0.4rem', borderRadius: '4px' }}>{t}</span>
                        ))}
                      </div>
                    </div>
                    <div className="admin-item-actions">
                      <button className="btn-icon-edit" onClick={() => openProjModal(proj)} title="Edit"><Edit3 size={16} /></button>
                      <button className="btn-icon-danger" onClick={() => handleDeleteProj(proj.id || proj._id)} title="Delete"><Trash2 size={16} /></button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* CERTIFICATES TAB */}
          {activeTab === 'certificates' && (
            <div>
              <div className="admin-section-header">
                <h3>Certificates & Credentials</h3>
                <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap' }}>
                  <button type="button" className="btn btn-secondary btn-signout" onClick={handleSaveAllToDB} disabled={isSaving}>
                    <Save size={15} /> {isSaving ? 'Saving...' : 'Save'}
                  </button>
                  <button className="btn btn-primary btn-signout" onClick={() => openCertModal()}>
                    <Plus size={16} /> Add Certificate
                  </button>
                </div>
              </div>

              <div className="admin-item-list">
                {data.certificates && data.certificates.map(cert => (
                  <div key={cert.id || cert._id} className="admin-item-row">
                    <div className="admin-item-info">
                      <span className="admin-item-title">{cert.title}</span>
                      <span className="admin-item-subtitle">
                        {cert.date}{cert.issuer ? ` | Issued by ${cert.issuer}` : ''}
                      </span>
                    </div>
                    <div className="admin-item-actions">
                      <button className="btn-icon-edit" onClick={() => openCertModal(cert)} title="Edit"><Edit3 size={16} /></button>
                      <button className="btn-icon-danger" onClick={() => handleDeleteCert(cert.id || cert._id)} title="Delete"><Trash2 size={16} /></button>
                    </div>
                  </div>
                ))}
                {(!data.certificates || data.certificates.length === 0) && (
                  <p style={{ color: 'var(--text-secondary)', textAlign: 'center', padding: '2rem' }}>No certificates added yet.</p>
                )}
              </div>
            </div>
          )}

          {/* AWARDS TAB */}
          {activeTab === 'awards' && (
            <div>
              <div className="admin-section-header">
                <h3>Awards & Achievements</h3>
                <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap' }}>
                  <button type="button" className="btn btn-secondary btn-signout" onClick={handleSaveAllToDB} disabled={isSaving}>
                    <Save size={15} /> {isSaving ? 'Saving...' : 'Save'}
                  </button>
                  <button className="btn btn-primary btn-signout" onClick={() => openAwardModal()}>
                    <Plus size={16} /> Add Award
                  </button>
                </div>
              </div>

              <div className="admin-item-list">
                {data.awards && data.awards.map(award => (
                  <div key={award.id || award._id} className="admin-item-row">
                    <div className="admin-item-info">
                      <span className="admin-item-title">{award.title}</span>
                      <span className="admin-item-subtitle">{award.issuer} | {award.date}</span>
                      {award.description && <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>{award.description}</p>}
                    </div>
                    <div className="admin-item-actions">
                      <button className="btn-icon-edit" onClick={() => openAwardModal(award)} title="Edit"><Edit3 size={16} /></button>
                      <button className="btn-icon-danger" onClick={() => handleDeleteAward(award.id || award._id)} title="Delete"><Trash2 size={16} /></button>
                    </div>
                  </div>
                ))}
                {(!data.awards || data.awards.length === 0) && (
                  <p style={{ color: 'var(--text-secondary)', textAlign: 'center', padding: '2rem' }}>No awards added yet.</p>
                )}
              </div>
            </div>
          )}

          {/* MESSAGES TAB */}
          {activeTab === 'messages' && (
            <div>
              <div className="admin-section-header">
                <div>
                  <h3>Contact Messages Inbox</h3>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', margin: '0.25rem 0 0 0' }}>
                    Messages submitted by visitors through your portfolio contact form (Stored in MongoDB Atlas).
                  </p>
                </div>
                <button className="btn btn-secondary" onClick={loadMessages} disabled={isLoadingMessages}>
                  <RefreshCw size={15} className={isLoadingMessages ? 'spin-animation' : ''} /> Refresh Messages
                </button>
              </div>

              <div className="admin-item-list" style={{ marginTop: '1.25rem' }}>
                {messages && messages.length > 0 ? (
                  messages.map(msg => (
                    <div key={msg._id || msg.id} className="admin-item-row" style={{ flexDirection: 'column', alignItems: 'flex-start', gap: '0.75rem', padding: '1.25rem', background: 'var(--bg-glass)', borderRadius: '12px', border: '1px solid var(--border-glass)' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%', alignItems: 'center' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                          <span style={{ fontWeight: 700, fontSize: '1rem', color: 'var(--text-primary)' }}>{msg.name}</span>
                          <span style={{ fontSize: '0.82rem', color: 'var(--accent-primary)', background: 'rgba(2, 132, 199, 0.1)', padding: '0.15rem 0.6rem', borderRadius: '12px' }}>{msg.email}</span>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                          <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                            {msg.createdAt ? new Date(msg.createdAt).toLocaleString() : ''}
                          </span>
                          <button className="btn-icon-danger" onClick={() => handleDeleteMsg(msg._id || msg.id)} title="Delete Message">
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </div>

                      <div style={{ width: '100%' }}>
                        <div style={{ fontWeight: 600, fontSize: '0.92rem', color: 'var(--text-secondary)', marginBottom: '0.35rem' }}>
                          Subject: {msg.subject}
                        </div>
                        <div style={{ fontSize: '0.9rem', color: 'var(--text-primary)', background: 'rgba(0, 0, 0, 0.03)', padding: '0.85rem 1rem', borderRadius: '8px', borderLeft: '3px solid var(--accent-primary)', whiteSpace: 'pre-wrap' }}>
                          {msg.message}
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div style={{ textAlign: 'center', padding: '3rem 1rem', color: 'var(--text-secondary)', background: 'var(--bg-glass)', borderRadius: '12px', border: '1px dashed var(--border-glass)' }}>
                    <Inbox size={40} style={{ margin: '0 auto 0.75rem auto', opacity: 0.5, display: 'block' }} />
                    <h4 style={{ margin: 0, color: 'var(--text-primary)' }}>No Messages Received Yet</h4>
                    <p style={{ fontSize: '0.85rem', marginTop: '0.25rem' }}>Messages sent via the Contact section will appear here in real-time.</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* SECURITY TAB */}
          {activeTab === 'security' && (
            <div style={{ maxWidth: '550px' }}>
              <div className="admin-section-header" style={{ marginBottom: '1.5rem' }}>
                <div>
                  <h3>Change Admin Passcode</h3>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', margin: '0.25rem 0 0 0' }}>
                    Update the passcode required to access your Admin Executive Console.
                  </p>
                </div>
              </div>

              <form onSubmit={handleChangePassword} className="glass-card" style={{ padding: '1.75rem', borderRadius: '16px', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                <div className="form-group">
                  <label className="form-label">Current Passcode</label>
                  <input 
                    type="password" 
                    value={passwordForm.currentPassword} 
                    onChange={(e) => setPasswordForm(prev => ({ ...prev, currentPassword: e.target.value }))} 
                    className="form-input" 
                    placeholder="Enter current passcode"
                    required 
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">New Passcode</label>
                  <input 
                    type="password" 
                    value={passwordForm.newPassword} 
                    onChange={(e) => setPasswordForm(prev => ({ ...prev, newPassword: e.target.value }))} 
                    className="form-input" 
                    placeholder="Enter new passcode"
                    required 
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Confirm New Passcode</label>
                  <input 
                    type="password" 
                    value={passwordForm.confirmPassword} 
                    onChange={(e) => setPasswordForm(prev => ({ ...prev, confirmPassword: e.target.value }))} 
                    className="form-input" 
                    placeholder="Re-enter new passcode"
                    required 
                  />
                </div>

                {passwordError && (
                  <div style={{ color: '#ef4444', fontSize: '0.88rem', display: 'flex', alignItems: 'center', gap: '0.4rem', background: 'rgba(239, 68, 68, 0.1)', padding: '0.66rem 0.9rem', borderRadius: '8px', border: '1px solid rgba(239, 68, 68, 0.2)' }}>
                    <AlertCircle size={16} /> {passwordError}
                  </div>
                )}

                {passwordSuccess && (
                  <div style={{ color: '#10b981', fontSize: '0.88rem', display: 'flex', alignItems: 'center', gap: '0.4rem', background: 'rgba(16, 185, 129, 0.1)', padding: '0.66rem 0.9rem', borderRadius: '8px', border: '1px solid rgba(16, 185, 129, 0.2)' }}>
                    <CheckCircle size={16} /> {passwordSuccess}
                  </div>
                )}

                <button type="submit" className="btn btn-primary" style={{ justifyContent: 'center', marginTop: '0.5rem', padding: '0.75rem' }}>
                  <Key size={16} /> Update Passcode
                </button>
              </form>
            </div>
          )}
        </div>
      </main>

      {/* EDUCATION MODAL */}
      {showEduModal && (
        <div className="admin-modal-backdrop">
          <div className="admin-modal-card glass-card">
            <h3 style={{ marginBottom: '1.5rem', color: 'var(--accent-primary)' }}>{eduEditItem ? 'Edit Education' : 'Add Education'}</h3>
            <form onSubmit={handleSaveEdu} className="admin-fields-grid">
              <div className="form-group">
                <label className="form-label">Degree Name</label>
                <input type="text" value={eduForm.degree} onChange={(e) => setEduForm(prev => ({ ...prev, degree: e.target.value }))} className="form-input" required placeholder="e.g. B.Tech Computer Science" />
              </div>
              <div className="form-group">
                <label className="form-label">Institution / School</label>
                <input type="text" value={eduForm.institution} onChange={(e) => setEduForm(prev => ({ ...prev, institution: e.target.value }))} className="form-input" required placeholder="e.g. Anna University" />
              </div>
              <div className="admin-fields-row">
                <div className="form-group">
                  <label className="form-label">Academic Period</label>
                  <input type="text" value={eduForm.period} onChange={(e) => setEduForm(prev => ({ ...prev, period: e.target.value }))} className="form-input" required placeholder="e.g. 2022 - 2026" />
                </div>
                <div className="form-group">
                  <label className="form-label">Grade / Score</label>
                  <input type="text" value={eduForm.grade} onChange={(e) => setEduForm(prev => ({ ...prev, grade: e.target.value }))} className="form-input" placeholder="e.g. CGPA: 8.9 / 10" />
                </div>
              </div>

              <div className="admin-footer-actions">
                <button type="button" className="btn btn-secondary" onClick={() => setShowEduModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Save Entry</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* EXPERIENCE MODAL */}
      {showExpModal && (
        <div className="admin-modal-backdrop">
          <div className="admin-modal-card glass-card">
            <h3 style={{ marginBottom: '1.5rem', color: 'var(--accent-primary)' }}>{expEditItem ? 'Edit Experience' : 'Add Experience'}</h3>
            <form onSubmit={handleSaveExp} className="admin-fields-grid">
              <div className="form-group">
                <label className="form-label">Job Title / Role</label>
                <input type="text" value={expForm.role} onChange={(e) => setExpForm(prev => ({ ...prev, role: e.target.value }))} className="form-input" required placeholder="e.g. Full-Stack Web Intern" />
              </div>
              <div className="form-group">
                <label className="form-label">Company Name</label>
                <input type="text" value={expForm.company} onChange={(e) => setExpForm(prev => ({ ...prev, company: e.target.value }))} className="form-input" required placeholder="e.g. TechCorp Solutions" />
              </div>
              <div className="form-group">
                <label className="form-label">Period / Duration</label>
                <input type="text" value={expForm.period} onChange={(e) => setExpForm(prev => ({ ...prev, period: e.target.value }))} className="form-input" required placeholder="e.g. Jun 2025 - Present" />
              </div>
              <div className="form-group">
                <label className="form-label">Job Description</label>
                <textarea value={expForm.description} onChange={(e) => setExpForm(prev => ({ ...prev, description: e.target.value }))} className="form-textarea" required placeholder="Outline key tasks, responsibilities, accomplishments..." rows={4}></textarea>
              </div>

              <div className="admin-footer-actions">
                <button type="button" className="btn btn-secondary" onClick={() => setShowExpModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Save Position</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* PROJECTS MODAL */}
      {showProjModal && (
        <div className="admin-modal-backdrop">
          <div className="admin-modal-card glass-card">
            <h3 style={{ marginBottom: '1.5rem', color: 'var(--accent-primary)' }}>{projEditItem ? 'Edit Project' : 'Create Project'}</h3>
            <form onSubmit={handleSaveProj} className="admin-fields-grid">
              <div className="form-group">
                <label className="form-label">Project Title</label>
                <input type="text" value={projForm.title} onChange={(e) => setProjForm(prev => ({ ...prev, title: e.target.value }))} className="form-input" required placeholder="e.g. E-Commerce Portal" />
              </div>
              <div className="form-group">
                <label className="form-label">Description</label>
                <textarea value={projForm.description} onChange={(e) => setProjForm(prev => ({ ...prev, description: e.target.value }))} className="form-textarea" required placeholder="Describe what the application does..." rows={3}></textarea>
              </div>
              <div className="form-group">
                <label className="form-label">Mockup / Banner Image URL</label>
                <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
                  <input 
                    type="text" 
                    value={projForm.image} 
                    onChange={(e) => setProjForm(prev => ({ ...prev, image: e.target.value }))} 
                    className="form-input" 
                    style={{ flexGrow: 1 }}
                    placeholder="e.g. https://images.unsplash.com/..." 
                  />
                  <input 
                    type="file" 
                    accept="image/*" 
                    id="project-photo-file" 
                    onChange={handleProjectPhotoUpload} 
                    style={{ display: 'none' }}
                  />
                  <label htmlFor="project-photo-file" className="btn btn-secondary" style={{ cursor: 'pointer', whiteSpace: 'nowrap', padding: '0.7rem 1.2rem', borderRadius: '8px' }}>
                    <Upload size={16} /> Choose File
                  </label>
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Tech Tags (comma separated)</label>
                <input type="text" value={projForm.tagsInput} onChange={(e) => setProjForm(prev => ({ ...prev, tagsInput: e.target.value }))} className="form-input" placeholder="e.g. React, Node.js, Express, MongoDB" />
              </div>
              <div className="admin-fields-row">
                <div className="form-group">
                  <label className="form-label">GitHub Code Link</label>
                  <input type="url" value={projForm.githubLink} onChange={(e) => setProjForm(prev => ({ ...prev, githubLink: e.target.value }))} className="form-input" placeholder="e.g. https://github.com/..." />
                </div>
                <div className="form-group">
                  <label className="form-label">Live Demo Link</label>
                  <input type="url" value={projForm.liveLink} onChange={(e) => setProjForm(prev => ({ ...prev, liveLink: e.target.value }))} className="form-input" placeholder="e.g. https://example.com" />
                </div>
              </div>

              <div className="admin-footer-actions">
                <button type="button" className="btn btn-secondary" onClick={() => setShowProjModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Save Project</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* CERTIFICATES MODAL */}
      {showCertModal && (
        <div className="admin-modal-backdrop">
          <div className="admin-modal-card glass-card">
            <h3 style={{ marginBottom: '1.5rem', color: 'var(--accent-primary)' }}>{certEditItem ? 'Edit Certificate' : 'Add Certificate'}</h3>
            <form onSubmit={handleSaveCert} className="admin-fields-grid">
              <div className="form-group">
                <label className="form-label">Title *</label>
                <input type="text" value={certForm.title} onChange={(e) => setCertForm(prev => ({ ...prev, title: e.target.value }))} className="form-input" required placeholder="e.g. Full-Stack Web Development" />
              </div>
              <div className="admin-fields-row">
                <div className="form-group">
                  <label className="form-label">Date *</label>
                  <input type="text" value={certForm.date} onChange={(e) => setCertForm(prev => ({ ...prev, date: e.target.value }))} className="form-input" required placeholder="e.g. 2025" />
                </div>
                <div className="form-group">
                  <label className="form-label">Issued By (Optional)</label>
                  <input type="text" value={certForm.issuer} onChange={(e) => setCertForm(prev => ({ ...prev, issuer: e.target.value }))} className="form-input" placeholder="e.g. Coursera / Meta" />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Photo URL or Upload (Optional)</label>
                <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
                  <input
                    type="text"
                    value={certForm.image}
                    onChange={(e) => setCertForm(prev => ({ ...prev, image: e.target.value }))}
                    className="form-input"
                    style={{ flexGrow: 1 }}
                    placeholder="https://... or upload photo"
                  />
                  <input
                    type="file"
                    accept="image/*"
                    id="cert-image-upload"
                    style={{ display: 'none' }}
                    onChange={handleCertImageUpload}
                  />
                  <label htmlFor="cert-image-upload" className="btn btn-secondary" style={{ padding: '0.6rem 0.9rem', fontSize: '0.85rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.4rem', margin: 0, flexShrink: 0 }}>
                    <Upload size={15} /> Upload
                  </label>
                </div>
              </div>

              <div className="admin-footer-actions">
                <button type="button" className="btn btn-secondary" onClick={() => setShowCertModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Save Certificate</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* AWARDS MODAL */}
      {showAwardModal && (
        <div className="admin-modal-backdrop">
          <div className="admin-modal-card glass-card">
            <h3 style={{ marginBottom: '1.5rem', color: 'var(--accent-primary)' }}>{awardEditItem ? 'Edit Award' : 'Add Award'}</h3>
            <form onSubmit={handleSaveAward} className="admin-fields-grid">
              <div className="form-group">
                <label className="form-label">Award Title</label>
                <input type="text" value={awardForm.title} onChange={(e) => setAwardForm(prev => ({ ...prev, title: e.target.value }))} className="form-input" required placeholder="e.g. 2nd Place - Web Design Competition" />
              </div>
              <div className="form-group">
                <label className="form-label">Issuer / Organization</label>
                <input type="text" value={awardForm.issuer} onChange={(e) => setAwardForm(prev => ({ ...prev, issuer: e.target.value }))} className="form-input" required placeholder="e.g. Hindustan College of Arts and Science" />
              </div>
              <div className="form-group">
                <label className="form-label">Year / Date</label>
                <input type="text" value={awardForm.date} onChange={(e) => setAwardForm(prev => ({ ...prev, date: e.target.value }))} className="form-input" required placeholder="e.g. 2026" />
              </div>
              <div className="form-group">
                <label className="form-label">Description (Optional)</label>
                <textarea value={awardForm.description} onChange={(e) => setAwardForm(prev => ({ ...prev, description: e.target.value }))} className="form-textarea" placeholder="Describe the award or achievement..." rows={3}></textarea>
              </div>

              <div className="admin-footer-actions">
                <button type="button" className="btn btn-secondary" onClick={() => setShowAwardModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Save Entry</button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* DATABASE CONNECTION HEALTH DIAGNOSTICS MODAL */}
      {showHealthModal && dbHealth && (
        <div className="admin-modal-backdrop" onClick={() => setShowHealthModal(false)}>
          <div className="admin-modal-card glass-card" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '520px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                <Database size={22} style={{ color: 'var(--accent-primary)' }} />
                <h3 style={{ margin: 0, color: 'var(--text-primary)' }}>Database Connection Status</h3>
              </div>
              <button 
                type="button" 
                onClick={() => setShowHealthModal(false)}
                style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', fontSize: '1.5rem', cursor: 'pointer' }}
              >
                &times;
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div style={{ 
                background: dbHealth.status === 'online' ? 'rgba(16, 185, 129, 0.08)' : dbHealth.status === 'local' ? 'rgba(245, 158, 11, 0.08)' : 'rgba(239, 68, 68, 0.08)',
                border: dbHealth.status === 'online' ? '1px solid rgba(16, 185, 129, 0.25)' : dbHealth.status === 'local' ? '1px solid rgba(245, 158, 11, 0.25)' : '1px solid rgba(239, 68, 68, 0.25)',
                padding: '1.25rem',
                borderRadius: '12px',
                display: 'flex',
                alignItems: 'center',
                gap: '1rem'
              }}>
                <div style={{
                  width: '42px',
                  height: '42px',
                  borderRadius: '50%',
                  background: dbHealth.status === 'online' ? '#10b981' : dbHealth.status === 'local' ? '#f59e0b' : '#ef4444',
                  display: 'flex',
                  justifyContent: 'center',
                  alignItems: 'center',
                  color: 'white',
                  fontWeight: 'bold'
                }}>
                  <Wifi size={22} />
                </div>

                <div>
                  <h4 style={{ margin: 0, color: dbHealth.status === 'online' ? '#10b981' : dbHealth.status === 'local' ? '#d97706' : '#ef4444', fontSize: '1.1rem' }}>
                    {dbHealth.status === 'online' ? 'MongoDB Atlas Connected' : dbHealth.status === 'local' ? 'Backend API Connected (Local JSON)' : 'Server Disconnected'}
                  </h4>
                  <p style={{ margin: '0.2rem 0 0 0', fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                    {dbHealth.status === 'online' ? 'Real-time database sync is active and operational.' : dbHealth.status === 'local' ? 'Backend server is live and persisting to local JSON files (MongoDB Atlas unreachable).' : 'Using LocalStorage offline cache.'}
                  </p>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.85rem' }}>
                <div style={{ background: 'var(--bg-glass)', padding: '0.85rem 1rem', borderRadius: '8px', border: '1px solid var(--border-glass)' }}>
                  <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Response Latency</span>
                  <p style={{ margin: '0.2rem 0 0 0', fontWeight: 600, color: 'var(--accent-primary)' }}>{dbHealth.responseTime}</p>
                </div>
                <div style={{ background: 'var(--bg-glass)', padding: '0.85rem 1rem', borderRadius: '8px', border: '1px solid var(--border-glass)' }}>
                  <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Database State</span>
                  <p style={{ margin: '0.2rem 0 0 0', fontWeight: 600, color: 'var(--accent-secondary)' }}>{dbHealth.dbState}</p>
                </div>
              </div>

              <div style={{ background: 'var(--bg-glass)', padding: '0.85rem 1rem', borderRadius: '8px', border: '1px solid var(--border-glass)' }}>
                <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Cluster Endpoint</span>
                <p style={{ margin: '0.2rem 0 0 0', fontFamily: 'monospace', fontSize: '0.85rem', color: 'var(--text-primary)', wordBreak: 'break-all' }}>
                  {dbHealth.cluster || 'cluster0.hw2qv5l.mongodb.net/portfolio_db'}
                </p>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '0.5rem' }}>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Checked at: {new Date(dbHealth.timestamp || Date.now()).toLocaleTimeString()}</span>
                <button 
                  type="button" 
                  className="btn btn-primary" 
                  onClick={handleCheckConnection}
                  disabled={isCheckingDb}
                  style={{ padding: '0.5rem 1rem', fontSize: '0.85rem' }}
                >
                  <RefreshCw size={14} className={isCheckingDb ? 'spin-animation' : ''} /> Re-check
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
      {/* Floating Toast Notification for Save / Delete */}
      {(savedSuccess || errorAlert) && (
        <div className={`admin-floating-toast ${errorAlert ? 'error' : 'success'}`}>
          {errorAlert ? <AlertCircle size={18} /> : <CheckCircle size={18} />}
          <span>{errorAlert || savedSuccess}</span>
        </div>
      )}
    </div>
  );
};

export default AdminPanel;
