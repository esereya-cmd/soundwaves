
import { useState } from "react";
import PlaylistControls from "../components/PlaylistControls";

function PlaylistDetails({
  playlist,
  onBack,
  onSelectTrack,
  isLoading = false,
  error = "",
  onRenamePlaylist,
  onDeletePlaylist,
  onRemoveTrack,
  onReorderTracks,
}) {
  const [trackToRemove, setTrackToRemove] = useState(null);
  const [isRemoving, setIsRemoving] = useState(false);
  const [removeMessage, setRemoveMessage] = useState("");
  const [removeError, setRemoveError] = useState("");
  const [isReordering, setIsReordering] = useState(false);
  const [reorderMessage, setReorderMessage] = useState("");
  const [reorderError, setReorderError] = useState("");

  async function handleRemoveTrack() {
    if (!trackToRemove || isRemoving) {
      return;
    }

    setIsRemoving(true);
    setRemoveError("");
    setRemoveMessage("");

    try {
      if (!onRemoveTrack) {
        throw new Error("Remove-track API is not connected.");
      }

      await onRemoveTrack(playlist.id, trackToRemove.id);

      setRemoveMessage(
        "Remove request completed. Refresh playlist details to confirm."
      );
      setTrackToRemove(null);
    } catch {
      setRemoveError(
        "Unable to remove track from playlist. Please try again."
      );
    } finally {
      setIsRemoving(false);
    }
  }

  async function handleMoveTrack(index, offset) {
    if (!onReorderTracks || isReordering) {
      return;
    }

    const tracks = Array.isArray(playlist?.tracks) ? playlist.tracks : [];
    const targetIndex = index + offset;

    if (targetIndex < 0 || targetIndex >= tracks.length) {
      return;
    }

    const orderedTracks = [...tracks];
    [orderedTracks[index], orderedTracks[targetIndex]] = [
      orderedTracks[targetIndex],
      orderedTracks[index],
    ];

    setIsReordering(true);
    setReorderError("");
    setReorderMessage("");

    try {
      await onReorderTracks(
        playlist.id,
        orderedTracks.map((track) => track.id)
      );
      setReorderMessage("Track order updated.");
    } catch (error) {
      setReorderError(
        error instanceof Error
          ? error.message
          : "Unable to reorder tracks. Please try again."
      );
    } finally {
      setIsReordering(false);
    }
  }

  if (isLoading) {
    return (
      <main className="playlist-details">
        <button type="button" onClick={onBack}>
          Back to Playlists
        </button>

        <h1>Playlist Details</h1>
        <p role="status">Loading playlist...</p>
      </main>
    );
  }

  if (error) {
    return (
      <main className="playlist-details">
        <button type="button" onClick={onBack}>
          Back to Playlists
        </button>

        <h1>Playlist Details</h1>
        <p role="alert">{error}</p>
      </main>
    );
  }

  if (!playlist) {
    return (
      <main className="playlist-details">
        <button type="button" onClick={onBack}>
          Back to Playlists
        </button>

        <h1>Playlist Details</h1>
        <p>No playlist selected.</p>
      </main>
    );
  }

  const tracks = Array.isArray(playlist.tracks)
    ? playlist.tracks
    : [];

  return (
    <main className="playlist-details">
      <button type="button" onClick={onBack}>
        Back to Playlists
      </button>

      <h1>{playlist.name}</h1>
      <h2>Tracks</h2>

      {tracks.length === 0 ? (
        <p>No tracks in this playlist.</p>
      ) : (
        <ul className="playlist-tracks">
          {tracks.map((track, index) => (
            <li key={track.id}>
              <button
                type="button"
                onClick={() => onSelectTrack?.(track)}
              >
                {track.title}
              </button>

              <div className="playlist-track-order-controls">
                <button
                  type="button"
                  aria-label={`Move ${track.title} up`}
                  disabled={isReordering || index === 0 || !onReorderTracks}
                  onClick={() => handleMoveTrack(index, -1)}
                >
                  Move up
                </button>

                <button
                  type="button"
                  aria-label={`Move ${track.title} down`}
                  disabled={
                    isReordering || index === tracks.length - 1 || !onReorderTracks
                  }
                  onClick={() => handleMoveTrack(index, 1)}
                >
                  Move down
                </button>
              </div>

              <button
                type="button"
                disabled={isRemoving || isReordering}
                onClick={() => {
                  setTrackToRemove(track);
                  setRemoveError("");
                  setRemoveMessage("");
                }}
              >
                Remove Track
              </button>
            </li>
          ))}
        </ul>
      )}

      {trackToRemove && (
        <section className="playlist-remove-confirmation">
          <p>
            Remove {trackToRemove.title} from this playlist?
          </p>

          <button
            type="button"
            disabled={isRemoving}
            onClick={handleRemoveTrack}
          >
            {isRemoving ? "Removing..." : "Confirm Remove"}
          </button>

          <button
            type="button"
            disabled={isRemoving}
            onClick={() => {
              setTrackToRemove(null);
              setRemoveError("");
            }}
          >
            Cancel
          </button>
        </section>
      )}

      {removeError && <p role="alert">{removeError}</p>}
      {removeMessage && <p role="status">{removeMessage}</p>}
      {reorderError && <p role="alert">{reorderError}</p>}
      {reorderMessage && <p role="status">{reorderMessage}</p>}

      <PlaylistControls
        playlist={playlist}
        onRename={onRenamePlaylist}
        onDelete={onDeletePlaylist}
      />
    </main>
  );
}

export default PlaylistDetails;
