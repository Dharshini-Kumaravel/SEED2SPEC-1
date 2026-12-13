import React, { useState } from 'react';
import {
  Calendar,
  CheckCircle2,
  Clock,
  FileCheck2,
  Flag,
  Plus,
  TrendingUp,
  User,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { MilestoneItem, TaskStatus } from '../types';

const TASK_STATUS_OPTIONS: TaskStatus[] = ['To Do', 'In Progress', 'Under Review', 'Completed'];

export const TaskTrackerPage: React.FC = () => {
  const {
    activeProject,
    role,
    user,
    updateTask,
    addTask,
    addMilestone,
    updateMilestone,
    setPage,
  } = useApp();

  const [tab, setTab] = useState<'tasks' | 'milestones' | 'timeline'>('tasks');
  const [showAddTask, setShowAddTask] = useState(false);
  const [newName, setNewName] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newPriority, setNewPriority] = useState<'High' | 'Medium' | 'Low'>('Medium');
  const [newStart, setNewStart] = useState('2026-12-13');
  const [newDue, setNewDue] = useState('2026-12-28');
  const [newMember, setNewMember] = useState(user?.name || 'Lead Developer');
  const [newMilestoneId, setNewMilestoneId] = useState('');

  // Milestone form
  const [showAddMilestone, setShowAddMilestone] = useState(false);
  const [msName, setMsName] = useState('');
  const [msDesc, setMsDesc] = useState('');
  const [msDate, setMsDate] = useState('2026-12-30');

  if (!activeProject) {
    return (
      <div className="s2s-card rounded-2xl p-10 text-center max-w-lg mx-auto space-y-4">
        <h2 className="text-lg font-bold text-[#071A33]">No Active Project</h2>
        <p className="text-sm text-slate-600">Select or create a project to manage milestones and tasks.</p>
        <button
          onClick={() => setPage(role === 'client' ? 'discover' : 'dev-projects')}
          className="btn-primary px-5 py-2.5 rounded-xl text-xs font-bold"
        >
          Go to Projects
        </button>
      </div>
    );
  }

  const milestones = activeProject.milestones || [];
  const completedCount = activeProject.tasks.filter((t) => t.status === 'Completed').length;
  const inProgressCount = activeProject.tasks.filter((t) => t.status === 'In Progress').length;
  const underReviewCount = activeProject.tasks.filter((t) => t.status === 'Under Review').length;
  const progressPct = Math.round(
    (completedCount / Math.max(activeProject.tasks.length, 1)) * 100
  );

  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    addTask({
      milestoneId: newMilestoneId || milestones[0]?.id,
      name: newName.trim(),
      description: newDesc.trim() || 'Development task',
      assignedMember: newMember.trim() || 'Developer',
      status: 'To Do',
      priority: newPriority,
      startDate: newStart,
      dueDate: newDue,
      progressNote: 'Scheduled in project plan.',
    });
    setNewName('');
    setNewDesc('');
    setShowAddTask(false);
  };

  const handleAddMilestone = (e: React.FormEvent) => {
    e.preventDefault();
    if (!msName.trim()) return;
    addMilestone({
      name: msName.trim(),
      description: msDesc.trim(),
      targetDate: msDate,
      status: 'Planned',
    });
    setMsName('');
    setMsDesc('');
    setShowAddMilestone(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#071A33]">
            Milestones, Tasks & Project Timeline
          </h1>
          <p className="text-sm text-slate-600 mt-0.5">
            Track real execution across <strong>{activeProject.title}</strong> and connect completed milestones to Visual Deliverables.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setPage('deliverables')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-[#EAF3FA] text-[#176DB2] text-xs font-bold hover:bg-[#dcecf8]"
          >
            <FileCheck2 className="w-4 h-4" />
            Visual Deliverables
          </button>
          {role === 'developer' && (
            <button
              onClick={() => {
                setTab('tasks');
                setShowAddTask(!showAddTask);
              }}
              className="btn-teal inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold"
            >
              <Plus className="w-4 h-4" />
              Add Task
            </button>
          )}
        </div>
      </div>

      {/* Overall Progress Card */}
      <div className="s2s-card rounded-2xl p-6 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-sm font-bold text-[#071A33]">
            <TrendingUp className="w-4 h-4 text-[#10B99A]" />
            Actual Milestone & Task Completion
          </div>
          <span className="text-2xl font-extrabold text-[#10B99A]">{progressPct}%</span>
        </div>
        <div className="h-3 rounded-full bg-slate-100 overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-[#176DB2] to-[#10B99A] rounded-full transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>
        <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600">
          <span>
            <strong className="text-[#10B99A]">{completedCount}</strong> Completed
          </span>
          <span>
            <strong className="text-amber-600">{underReviewCount}</strong> Under Review
          </span>
          <span>
            <strong className="text-[#176DB2]">{inProgressCount}</strong> In Progress
          </span>
          <span>
            <strong>{activeProject.tasks.length}</strong> Total Tasks •{' '}
            <strong>{milestones.length}</strong> Milestones
          </span>
        </div>
      </div>

      {/* Sub-tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
        {[
          { id: 'tasks', label: `Tasks (${activeProject.tasks.length})` },
          { id: 'milestones', label: `Milestones (${milestones.length})` },
          { id: 'timeline', label: 'Project Timeline' },
        ].map((item) => (
          <button
            key={item.id}
            onClick={() => setTab(item.id as typeof tab)}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition ${
              tab === item.id
                ? 'bg-[#071A33] text-white'
                : 'bg-white border border-slate-200 text-slate-600 hover:border-[#176DB2]'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {tab === 'tasks' && (
        <div className="space-y-4">
          {showAddTask && role === 'developer' && (
            <form onSubmit={handleAddTask} className="s2s-card rounded-2xl p-5 space-y-3">
              <h3 className="font-bold text-sm text-[#071A33]">Create Development Task</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                <input
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="Task name *"
                  className="px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
                />
                <input
                  value={newMember}
                  onChange={(e) => setNewMember(e.target.value)}
                  placeholder="Assigned member"
                  className="px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
                />
                <select
                  value={newMilestoneId}
                  onChange={(e) => setNewMilestoneId(e.target.value)}
                  className="px-3.5 py-2 rounded-xl border border-slate-200 text-sm bg-white"
                >
                  <option value="">Assign to Milestone</option>
                  {milestones.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name}
                    </option>
                  ))}
                </select>
                <select
                  value={newPriority}
                  onChange={(e) => setNewPriority(e.target.value as 'High' | 'Medium' | 'Low')}
                  className="px-3.5 py-2 rounded-xl border border-slate-200 text-sm bg-white"
                >
                  <option value="High">High Priority</option>
                  <option value="Medium">Medium Priority</option>
                  <option value="Low">Low Priority</option>
                </select>
                <input
                  type="date"
                  value={newStart}
                  onChange={(e) => setNewStart(e.target.value)}
                  className="px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
                />
                <input
                  type="date"
                  value={newDue}
                  onChange={(e) => setNewDue(e.target.value)}
                  className="px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
                />
              </div>
              <input
                value={newDesc}
                onChange={(e) => setNewDesc(e.target.value)}
                placeholder="Task description..."
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
              />
              <button type="submit" className="btn-teal px-4 py-2 rounded-xl text-xs font-bold">
                Save Task
              </button>
            </form>
          )}

          <div className="space-y-3">
            {activeProject.tasks.map((task) => {
              const ms = milestones.find((m) => m.id === task.milestoneId);
              return (
                <div key={task.id} className="s2s-card rounded-2xl p-5 space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="font-bold text-sm text-[#071A33]">{task.name}</h3>
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                            task.priority === 'High'
                              ? 'bg-rose-50 text-rose-700 border border-rose-200'
                              : task.priority === 'Medium'
                              ? 'bg-amber-50 text-amber-800 border border-amber-200'
                              : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          {task.priority}
                        </span>
                        {ms && (
                          <span className="px-2 py-0.5 rounded-md bg-[#EAF3FA] text-[#176DB2] text-[10px] font-semibold">
                            {ms.name}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-600 mt-1">{task.description}</p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {role === 'developer' ? (
                        <select
                          value={task.status === 'Not Started' ? 'To Do' : task.status}
                          onChange={(e) =>
                            updateTask(task.id, { status: e.target.value as TaskStatus })
                          }
                          className="px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-bold text-[#071A33] bg-white"
                        >
                          {TASK_STATUS_OPTIONS.map((st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <span
                          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border ${
                            task.status === 'Completed'
                              ? 'bg-[#E8F8F4] text-[#0b7a65] border-[#10B99A]/30'
                              : task.status === 'Under Review'
                              ? 'bg-amber-50 text-amber-800 border-amber-200'
                              : task.status === 'In Progress'
                              ? 'bg-[#EAF3FA] text-[#176DB2] border-[#176DB2]/25'
                              : 'bg-slate-100 text-slate-600 border-slate-200'
                          }`}
                        >
                          {task.status === 'Completed' ? (
                            <CheckCircle2 className="w-3.5 h-3.5 text-[#10B99A]" />
                          ) : (
                            <Clock className="w-3.5 h-3.5" />
                          )}
                          {task.status === 'Not Started' ? 'To Do' : task.status}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-100 text-xs text-slate-500">
                    <div className="flex-1 min-w-[200px]">
                      <strong className="text-[#071A33]">Progress Note:</strong>{' '}
                      {role === 'developer' ? (
                        <input
                          value={task.progressNote}
                          onChange={(e) => updateTask(task.id, { progressNote: e.target.value })}
                          className="ml-1 px-2.5 py-1 rounded-lg border border-slate-200 text-xs w-full sm:w-72 text-[#071A33]"
                        />
                      ) : (
                        task.progressNote
                      )}
                    </div>
                    <div className="flex flex-wrap items-center gap-3">
                      {task.assignedMember && (
                        <span className="inline-flex items-center gap-1 text-[#071A33] font-medium">
                          <User className="w-3 h-3 text-[#176DB2]" />
                          {task.assignedMember}
                        </span>
                      )}
                      {task.startDate && <span>Start: {task.startDate}</span>}
                      <span className="font-semibold text-[#071A33]">Due: {task.dueDate}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {tab === 'milestones' && (
        <div className="space-y-4">
          {role === 'developer' && (
            <div className="flex justify-end">
              <button
                onClick={() => setShowAddMilestone(!showAddMilestone)}
                className="btn-primary inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold"
              >
                <Plus className="w-3.5 h-3.5" />
                Add Milestone
              </button>
            </div>
          )}

          {showAddMilestone && role === 'developer' && (
            <form onSubmit={handleAddMilestone} className="s2s-card rounded-2xl p-5 space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  value={msName}
                  onChange={(e) => setMsName(e.target.value)}
                  placeholder="Milestone name *"
                  className="px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
                />
                <input
                  type="date"
                  value={msDate}
                  onChange={(e) => setMsDate(e.target.value)}
                  className="px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
                />
              </div>
              <input
                value={msDesc}
                onChange={(e) => setMsDesc(e.target.value)}
                placeholder="Milestone deliverables summary..."
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
              />
              <button type="submit" className="btn-teal px-4 py-2 rounded-xl text-xs font-bold">
                Save Milestone
              </button>
            </form>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {milestones.map((ms) => {
              const linkedTasks = activeProject.tasks.filter((t) => t.milestoneId === ms.id);
              const linkedCompleted = linkedTasks.filter((t) => t.status === 'Completed').length;
              const linkedDelivs = (activeProject.deliverables || []).filter(
                (d) => d.milestoneId === ms.id || d.milestoneName === ms.name
              );
              return (
                <div key={ms.id} className="s2s-card rounded-2xl p-5 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <Flag className="w-4 h-4 text-[#10B99A]" />
                        <h3 className="text-sm font-bold text-[#071A33]">{ms.name}</h3>
                      </div>
                      <p className="text-xs text-slate-600 mt-1">{ms.description}</p>
                    </div>
                    {role === 'developer' ? (
                      <select
                        value={ms.status}
                        onChange={(e) =>
                          updateMilestone(ms.id, {
                            status: e.target.value as MilestoneItem['status'],
                          })
                        }
                        className="px-2.5 py-1 rounded-lg border border-slate-200 text-[11px] font-bold bg-white"
                      >
                        <option value="Planned">Planned</option>
                        <option value="In Progress">In Progress</option>
                        <option value="Submitted for Review">Submitted for Review</option>
                        <option value="Completed">Completed</option>
                      </select>
                    ) : (
                      <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#EAF3FA] text-[#176DB2]">
                        {ms.status}
                      </span>
                    )}
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-100 text-xs text-slate-500">
                    <span>
                      Tasks: <strong>{linkedCompleted}/{linkedTasks.length}</strong> • Visual Versions:{' '}
                      <strong>{linkedDelivs.length}</strong>
                    </span>
                    <span className="inline-flex items-center gap-1 font-semibold text-[#071A33]">
                      <Calendar className="w-3.5 h-3.5 text-[#176DB2]" />
                      Target: {ms.targetDate}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {tab === 'timeline' && (
        <div className="s2s-card rounded-2xl p-6 space-y-4">
          <h2 className="text-base font-bold text-[#071A33]">Project Delivery Timeline</h2>
          <div className="space-y-4 border-l-2 border-[#176DB2]/30 pl-5 ml-2">
            {milestones.map((ms) => (
              <div key={ms.id} className="relative space-y-1">
                <span className="absolute -left-[27px] top-1 w-3 h-3 rounded-full bg-[#10B99A] ring-4 ring-white" />
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-bold text-[#176DB2]">{ms.targetDate}</span>
                  <span className="text-sm font-bold text-[#071A33]">{ms.name}</span>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#F5F8FA] border border-slate-200 text-[#071A33]">
                    {ms.status}
                  </span>
                </div>
                <p className="text-xs text-slate-600">{ms.description}</p>
              </div>
            ))}
            {activeProject.tasks.map((t) => (
              <div key={t.id} className="relative space-y-0.5">
                <span className="absolute -left-[26px] top-1.5 w-2.5 h-2.5 rounded-full bg-[#176DB2] ring-4 ring-white" />
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="font-mono text-slate-500">
                    {t.startDate || 'Active'} → {t.dueDate}
                  </span>
                  <strong className="text-[#071A33]">{t.name}</strong>
                  <span className="text-[#0b7a65] font-semibold">({t.status})</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
