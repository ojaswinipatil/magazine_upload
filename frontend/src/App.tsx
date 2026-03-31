import React, { useState, useEffect } from 'react';
import { 
  Plus, BookOpen, Grid, Trash2, Edit2, Play, ChevronLeft, Layout, 
  Settings, Share2, Search, FileText, HelpCircle, CheckCircle2, Music, Video, List 
} from 'lucide-react';
import { cn } from './lib/utils';
import { ContentItem, ContentType, BookData, CrosswordData } from './types';
import ModernEditor from './components/ModernEditor';
import CrosswordEditor from './components/CrosswordEditor';
import InteractiveBookViewer from './components/InteractiveBookViewer';
import CrosswordViewer from './components/CrosswordViewer';
import { FillInBlanksEditor } from './components/LMS/FillInBlanksEditor';
import { GuessTheAnswerEditor } from './components/LMS/GuessTheAnswerEditor';
import { MultipleChoiceEditor } from './components/LMS/MultipleChoiceEditor';
import { TrueFalseEditor } from './components/LMS/TrueFalseEditor';
import { AudioEditor } from './components/LMS/AudioEditor';
import { VideoEditor } from './components/LMS/VideoEditor';
import { SummaryEditor } from './components/LMS/SummaryEditor';
import { PagesView } from './components/LMS/PagesView';
import { motion, AnimatePresence } from 'motion/react';
import { v4 as uuidv4 } from 'uuid';

// 🔥 Firebase imports
import { 
  collection, getDocs, addDoc, updateDoc, deleteDoc, doc 
} from "firebase/firestore";
import { db } from "./firebase";

type ViewState = 'dashboard' | 'editor' | 'viewer' | 'pages';

export default function App() {
  const [view, setView] = useState<ViewState>('dashboard');
  const [content, setContent] = useState<ContentItem[]>([]);
  const [activeItem, setActiveItem] = useState<ContentItem | null>(null);
  const [newContentType, setNewContentType] = useState<ContentType | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  const [showFillInBlanks, setShowFillInBlanks] = useState(false);
  const [showGuessTheAnswer, setShowGuessTheAnswer] = useState(false);
  const [showMultipleChoice, setShowMultipleChoice] = useState(false);
  const [showTrueFalse, setShowTrueFalse] = useState(false);
  const [showAudio, setShowAudio] = useState(false);
  const [showVideo, setShowVideo] = useState(false);
  const [showSummary, setShowSummary] = useState(false);

  useEffect(() => {
    fetchContent();
  }, []);

  // ✅ FETCH FROM FIREBASE
  const fetchContent = async () => {
    try {
      const snapshot = await getDocs(collection(db, "content"));
      const data = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setContent(data);
    } catch (err) {
      console.error('Failed to fetch content:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateNew = (type: ContentType) => {
    setNewContentType(type);
    setActiveItem(null);
    setView('editor');
  };

  const handleEdit = (item: ContentItem) => {
    setActiveItem(item);
    setNewContentType(null);
    setView('editor');
  };

  const handleView = (item: ContentItem) => {
    setActiveItem(item);
    setView('viewer');
  };

  // ✅ DELETE FROM FIREBASE
  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this content?')) return;

    try {
      await deleteDoc(doc(db, "content", id));
      setContent(content.filter(c => c.id !== id));
    } catch (err) {
      console.error('Failed to delete:', err);
    }
  };

  // ✅ SAVE TO FIREBASE
  const handleSave = async (title: string, data: any) => {
    try {
      if (!activeItem) {
        // CREATE
        await addDoc(collection(db, "content"), {
          type: newContentType,
          title,
          data,
          published: false,
          createdAt: new Date()
        });
      } else {
        // UPDATE
        const docRef = doc(db, "content", activeItem.id);

        await updateDoc(docRef, {
          title,
          data,
          updatedAt: new Date()
        });
      }

      await fetchContent();
      setView('dashboard');

      setShowFillInBlanks(false);
      setShowGuessTheAnswer(false);
      setShowMultipleChoice(false);
      setShowTrueFalse(false);
      setShowAudio(false);
      setShowVideo(false);
      setShowSummary(false);

    } catch (err) {
      console.error('Failed to save:', err);
    }
  };

  const filteredContent = content.filter(item => 
    item.type === 'interactive-book' &&
    item.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-[#f1f3f5] font-sans text-zinc-900">
      {/* KEEP REST SAME — NO CHANGE */}
    </div>
  );
}