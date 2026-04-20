import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core';
import {
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
  arrayMove,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { useTournamentStore } from '../../store/tournamentStore';
import type { Player } from '../../types/tournament';

function SortableItem({ player }: { player: Player }) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: player.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
    zIndex: isDragging ? 50 : 'auto',
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="flex items-center gap-3 px-4 py-3 transition-colors cursor-grab active:cursor-grabbing"
      {...attributes}
      {...listeners}
    >
      <div
        className="flex-shrink-0 w-7 h-7 flex items-center justify-center text-xs"
        style={{
          background: player.seed <= 4 ? 'rgba(255,215,0,0.15)' : '#1a1a26',
          border: `1px solid ${player.seed <= 4 ? '#ffd700' : '#2a2a3a'}`,
          borderRadius: '3px',
          color: player.seed <= 4 ? '#ffd700' : '#888899',
          fontFamily: 'Bebas Neue',
          fontSize: '0.85rem',
        }}
      >
        {player.seed}
      </div>
      <span className="text-sm flex-1" style={{ color: '#e8e8e8' }}>
        {player.name}
      </span>
      <span className="text-lg" style={{ color: '#2a2a3a' }}>
        ⠿
      </span>
    </div>
  );
}

export function SeedingManager() {
  const tournament = useTournamentStore((s) => s.tournament);
  const reorderPlayers = useTournamentStore((s) => s.reorderPlayers);
  const randomizeSeeds = useTournamentStore((s) => s.randomizeSeeds);
  const confirmSeeding = useTournamentStore((s) => s.confirmSeeding);
  const startPoolPlay = useTournamentStore((s) => s.startPoolPlay);

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  if (!tournament) return null;

  const players = tournament.players;

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const oldIndex = players.findIndex((p) => p.id === active.id);
    const newIndex = players.findIndex((p) => p.id === over.id);
    const reordered = arrayMove(players, oldIndex, newIndex);
    reorderPlayers(reordered.map((p) => p.id));
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-8">
      <div className="w-full max-w-lg">
        {/* Header */}
        <div className="mb-8">
          <h2
            className="text-4xl tracking-widest mb-1"
            style={{ fontFamily: 'Bebas Neue', color: '#ffd700' }}
          >
            SEEDING
          </h2>
          <p className="text-xs tracking-[0.2em] uppercase" style={{ color: '#888899' }}>
            Drag to reorder · #1 seed is protected top of bracket
          </p>
        </div>

        {/* Randomize */}
        <div className="flex justify-end mb-3">
          <button
            onClick={randomizeSeeds}
            className="px-4 py-2 text-xs tracking-[0.15em] transition-all"
            style={{
              background: 'transparent',
              border: '1px solid #2a2a3a',
              borderRadius: '4px',
              color: '#888899',
              cursor: 'pointer',
              fontFamily: 'Bebas Neue',
            }}
            onMouseEnter={(e) => {
              (e.target as HTMLElement).style.borderColor = '#00d4ff';
              (e.target as HTMLElement).style.color = '#00d4ff';
            }}
            onMouseLeave={(e) => {
              (e.target as HTMLElement).style.borderColor = '#2a2a3a';
              (e.target as HTMLElement).style.color = '#888899';
            }}
          >
            ⟳ RANDOMIZE
          </button>
        </div>

        {/* Sortable list */}
        <div
          className="mb-6 overflow-y-auto"
          style={{
            maxHeight: '400px',
            border: '1px solid #2a2a3a',
            borderRadius: '4px',
          }}
        >
          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragEnd={handleDragEnd}
          >
            <SortableContext
              items={players.map((p) => p.id)}
              strategy={verticalListSortingStrategy}
            >
              {players.map((player, i) => (
                <div
                  key={player.id}
                  style={{
                    borderBottom:
                      i < players.length - 1 ? '1px solid #1a1a26' : 'none',
                  }}
                >
                  <SortableItem player={player} />
                </div>
              ))}
            </SortableContext>
          </DndContext>
        </div>

        {/* Confirm */}
        <button
          onClick={tournament?.hasPoolPlay ? startPoolPlay : confirmSeeding}
          className="w-full py-4 text-base tracking-[0.2em] transition-all"
          style={{
            fontFamily: 'Bebas Neue',
            background: '#ffd700',
            color: '#0a0a0f',
            borderRadius: '4px',
            border: 'none',
            cursor: 'pointer',
            letterSpacing: '0.15em',
          }}
          onMouseEnter={(e) =>
            ((e.target as HTMLElement).style.background = '#ffe84d')
          }
          onMouseLeave={(e) =>
            ((e.target as HTMLElement).style.background = '#ffd700')
          }
        >
          {tournament?.hasPoolPlay ? 'START POOL PLAY →' : 'GENERATE BRACKET →'}
        </button>
      </div>
    </div>
  );
}
