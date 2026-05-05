import { CalendarClock, Inbox, ListTodo, Star, Sun } from "lucide-react";
import { TaskView } from "../store/localStore";

type Props = {
  activeView: TaskView;
  lists: Array<{ id: string; name: string }>;
  onChangeView: (view: TaskView) => void;
};

export function ListSidebar({ activeView, lists, onChangeView }: Props) {
  const builtIns: Array<{ label: string; view: TaskView; icon: JSX.Element }> = [
    { label: "我的一天", view: "my-day", icon: <Sun size={18} /> },
    { label: "重要", view: "important", icon: <Star size={18} /> },
    { label: "计划内", view: "planned", icon: <CalendarClock size={18} /> },
    { label: "全部任务", view: "all", icon: <Inbox size={18} /> }
  ];

  return (
    <nav className="sidebar" aria-label="清单导航">
      {builtIns.map((item) => (
        <button
          key={item.label}
          className="navItem"
          type="button"
          data-active={activeView === item.view}
          onClick={() => onChangeView(item.view)}
        >
          {item.icon}
          <span>{item.label}</span>
        </button>
      ))}
      <div className="navGroup">清单</div>
      {lists.map((list) => (
        <button key={list.id} className="navItem" type="button" onClick={() => onChangeView({ listId: list.id })}>
          <ListTodo size={18} />
          <span>{list.name}</span>
        </button>
      ))}
    </nav>
  );
}
