import ChannelCard from './ChannelCard'

export default function ChannelList({ channels, onEdit, onToggle }) {
  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
      {channels.map((channel) => (
        <ChannelCard key={channel.id} channel={channel} onEdit={onEdit} onToggle={onToggle} />
      ))}
    </div>
  )
}
