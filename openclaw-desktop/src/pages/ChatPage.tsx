import { useEffect, useCallback } from 'react';
import { SessionSidebar } from '@/features/chat/SessionSidebar';
import { ChatWindow } from '@/features/chat/ChatWindow';
import { MessageInput } from '@/features/chat/MessageInput';
import { ModelSwitcher } from '@/features/chat/ModelSwitcher';
import { useChatStore } from '@/stores/useChatStore';
import { openclawApi } from '@/services/openclaw-api';
import { MODEL_TEMPLATES } from '@/data/models';

export function ChatPage() {
  const {
    sessions,
    currentSessionId,
    messages,
    isStreaming,
    availableModels,
    currentModelId,
    setSessions,
    addSession,
    removeSession,
    updateSession,
    selectSession,
    setMessages,
    setIsStreaming,
    setCurrentModel,
    getCurrentModel,
  } = useChatStore();

  const currentModel = getCurrentModel();
  
  // Get recent message content for smart recommendation
  const recentContent = messages.length > 0 
    ? messages[messages.length - 1].content 
    : undefined;

  // Load sessions on mount
  useEffect(() => {
    const loadSessions = async () => {
      const data = await openclawApi.getSessions();
      setSessions(data);
    };
    loadSessions();
  }, [setSessions]);

  // Load messages when session changes
  useEffect(() => {
    if (currentSessionId) {
      const loadMessages = async () => {
        const data = await openclawApi.getMessages(currentSessionId);
        setMessages(data);
      };
      loadMessages();
    }
  }, [currentSessionId, setMessages]);

  const handleCreateSession = useCallback(async () => {
    const newSession = await openclawApi.createSession('新会话');
    addSession(newSession);
  }, [addSession]);

  const handleDeleteSession = useCallback(async (id: string) => {
    await openclawApi.deleteSession(id);
    removeSession(id);
  }, [removeSession]);

  const handleUpdateSessionTitle = useCallback(async (id: string, title: string) => {
    await openclawApi.updateSessionTitle(id, title);
    updateSession(id, { title });
  }, [updateSession]);

  const handleSelectSession = useCallback((id: string) => {
    selectSession(id);
  }, [selectSession]);

  const handleSendMessage = useCallback(async (content: string) => {
    if (!currentSessionId) {
      // Create new session if none selected
      const newSession = await openclawApi.createSession(content.slice(0, 20) || '新会话');
      // Set current model for new session
      newSession.currentModel = currentModelId;
      addSession(newSession);

      // Send message to new session
      setIsStreaming(true);
      await openclawApi.sendMessage(newSession.id, content, currentModelId);
      const updatedMessages = await openclawApi.getMessages(newSession.id);
      setMessages(updatedMessages);
      setIsStreaming(false);

      // Refresh sessions list
      const updatedSessions = await openclawApi.getSessions();
      setSessions(updatedSessions);
    } else {
      // Send to existing session
      setIsStreaming(true);
      await openclawApi.sendMessage(currentSessionId, content, currentModelId);
      const updatedMessages = await openclawApi.getMessages(currentSessionId);
      setMessages(updatedMessages);
      setIsStreaming(false);

      // Refresh sessions list
      const updatedSessions = await openclawApi.getSessions();
      setSessions(updatedSessions);
    }
  }, [currentSessionId, currentModelId, addSession, setMessages, setSessions, setIsStreaming]);

  // Handle template selection
  const handleTemplateSelect = useCallback((templateId: string) => {
    const template = MODEL_TEMPLATES.find((t) => t.id === templateId);
    if (template) {
      setCurrentModel(template.modelId);
    }
  }, [setCurrentModel]);

  return (
    <div className="h-[calc(100vh-7rem)] flex gap-0 rounded-lg overflow-hidden border border-border">
      {/* Session Sidebar */}
      <div className="w-72 flex-shrink-0">
        <SessionSidebar
          sessions={sessions}
          currentSessionId={currentSessionId}
          onSelectSession={handleSelectSession}
          onCreateSession={handleCreateSession}
          onDeleteSession={handleDeleteSession}
          onUpdateSessionTitle={handleUpdateSessionTitle}
        />
      </div>

      {/* Chat Area */}
      <div className="flex-1 flex flex-col bg-card/30">
        <ChatWindow messages={messages} isStreaming={isStreaming} />
        
        {/* Model Switcher + Message Input */}
        <div className="border-t border-border bg-card">
          {/* Model Switcher Bar */}
          <div className="px-4 py-2 border-b border-border/50 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-xs text-muted-foreground">当前模型:</span>
              <ModelSwitcher
                currentModel={currentModel}
                availableModels={availableModels}
                onModelChange={setCurrentModel}
                recentContent={recentContent}
                showTemplates={true}
                onTemplateSelect={handleTemplateSelect}
              />
            </div>
            {currentModel.description && (
              <span className="text-xs text-muted-foreground hidden sm:inline">
                {currentModel.description}
              </span>
            )}
          </div>
          
          {/* Message Input */}
          <MessageInput
            onSend={handleSendMessage}
            disabled={isStreaming}
            placeholder={currentSessionId ? '输入消息...' : '输入消息开始新对话...'}
          />
        </div>
      </div>
    </div>
  );
}
