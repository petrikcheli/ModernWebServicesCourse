import { useEffect, useState } from "react";
import { Table, Button, Input, Modal, Typography, message, Select } from "antd";
import type { ColumnsType } from "antd/es/table";

const { Title } = Typography;

const API_LIST = "http://127.0.0.1:8000/news/api/posts/";
const API_CREATE = "http://127.0.0.1:8000/news/pubs/create/";
const API_PUBS = "http://127.0.0.1:8000/news/pubs/";

interface News {
  id: number;
  title: string;
  body?: string;
  status?: string;
}

const getToken = () => localStorage.getItem("access");

const authHeaders = () => {
  const token = getToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
};

export default function NewsPage() {
  const [news, setNews] = useState<News[]>([]);
  const [loading, setLoading] = useState(false);

  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [status, setStatus] = useState("draft");

  const [search, setSearch] = useState("");

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editing, setEditing] = useState<News | null>(null);

  const fetchNews = async () => {
    setLoading(true);
    try {
      const res = await fetch(API_LIST);
      const data = await res.json();
      setNews(data);
    } catch (e) {
      console.log(e);
      message.error("Ошибка загрузки данных");
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchNews();
  }, []);

  const resetForm = () => {
    setTitle("");
    setBody("");
    setStatus("draft");
  };
  const handleSave = async () => {
    if (!title.trim()) return;

    const payload = {
    title,
    body,
    slug: title.toLowerCase().replace(/\s+/g, "-"),
    status: "PB", 
    };

    try {
      if (editing) {
        const res = await fetch(
          `${API_PUBS}${editing.id}/edit/`,
          {
            method: "PUT",
            headers: {
              "Content-Type": "application/json",
              ...authHeaders(),
            },
            body: JSON.stringify(payload),
          }
        );

        if (!res.ok) throw new Error();

        message.success("Новость обновлена");
      } else {
        const res = await fetch(API_CREATE, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            ...authHeaders(),
          },
          body: JSON.stringify(payload),
        });

        if (!res.ok) throw new Error();

        message.success("Новость добавлена");
      }

      setIsModalOpen(false);
      setEditing(null);
      resetForm();
      fetchNews();
    } catch (e) {
      console.log(e);
      message.error("Ошибка сохранения (проверь JWT / поля)");
    }
  };

  const handleDelete = async (id: number) => {
    try {
      const res = await fetch(`${API_PUBS}${id}/delete/`, {
        method: "DELETE",
        headers: {
          ...authHeaders(),
        },
      });

      if (!res.ok) throw new Error();

      message.success("Удалено");
      fetchNews();
    } catch (e) {
      console.log(e);
      message.error("Ошибка удаления");
    }
  };

  const handleEdit = (item: News) => {
    setEditing(item);
    setTitle(item.title);
    setBody(item.body || "");
    setIsModalOpen(true);
  };

  const filteredNews = news.filter((i) =>
    i.title.toLowerCase().includes(search.toLowerCase())
  );

  const columns: ColumnsType<News> = [
    { title: "ID", dataIndex: "id", width: 80 },
    { title: "Заголовок", dataIndex: "title" },
    { title: "Статус", dataIndex: "status" },
    {
      title: "Действия",
      width: 200,
      render: (_, record) => (
        <>
          <Button onClick={() => handleEdit(record)} style={{ marginRight: 8 }}>
            Редактировать
          </Button>
          <Button danger onClick={() => handleDelete(record.id)}>
            Удалить
          </Button>
        </>
      ),
    },
  ];

  return (
    <div style={{ padding: 20 }}>
      <Title level={2}>Новости</Title>

      <Input
        placeholder="Поиск..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        style={{ width: 300, marginBottom: 10 }}
      />

      <br />

      <Button
        type="primary"
        onClick={() => {
          setEditing(null);
          resetForm();
          setIsModalOpen(true);
        }}
      >
        Добавить новость
      </Button>

      <Table
        style={{ marginTop: 20 }}
        rowKey="id"
        columns={columns}
        dataSource={filteredNews}
        loading={loading}
        pagination={false}
      />

      <Modal
        open={isModalOpen}
        onCancel={() => setIsModalOpen(false)}
        onOk={handleSave}
        okText="Сохранить"
      >
        <Input
          placeholder="Заголовок"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          style={{ marginBottom: 10 }}
        />

        <Input.TextArea
          placeholder="Текст"
          value={body}
          onChange={(e) => setBody(e.target.value)}
          rows={4}
        />

        <Select
          value={status}
          onChange={setStatus}
          style={{ width: "100%", marginTop: 10 }}
          options={[
            { value: "draft", label: "Черновик" },
            { value: "published", label: "Опубликовано" },
          ]}
        />
      </Modal>
    </div>
  );
}