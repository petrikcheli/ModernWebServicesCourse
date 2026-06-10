import { useEffect, useState } from "react";
import {
  Table,
  Button,
  Input,
  Modal,
  Typography,
  message,
  Select,
} from "antd";
import type { ColumnsType } from "antd/es/table";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";

import * as XLSX from "xlsx";
import { saveAs } from "file-saver";

const { Title } = Typography;

const API_LIST = "http://127.0.0.1:8000/news/api/posts/";
const API_CREATE = "http://127.0.0.1:8000/news/pubs/create/";
const API_PUBS = "http://127.0.0.1:8000/news/pubs/";

interface News {
  id: number;
  title: string;
  body?: string;
  slug?: string;
  status?: string;
}

const getToken = () => localStorage.getItem("access");

export default function NewsPage() {
  const [news, setNews] = useState<News[]>([]);
  const [loading, setLoading] = useState(false);

  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [status, setStatus] = useState("PB");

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
    setStatus("PB");
  };

  // 💾 SAVE
  const handleSave = async () => {
    if (!title.trim()) return;

    const token = getToken();

    const payload = {
      title,
      body,
      slug: title.toLowerCase().replace(/\s+/g, "-"),
      status,
    };

    try {
      if (editing) {
        await fetch(`${API_PUBS}${editing.id}/edit/`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(payload),
        });

        message.success("Обновлено");
      } else {
        await fetch(API_CREATE, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(payload),
        });

        message.success("Добавлено");
      }

      setIsModalOpen(false);
      setEditing(null);
      resetForm();
      fetchNews();
    } catch (e) {
      console.log(e);
      message.error("Ошибка сохранения");
    }
  };

  // ❌ DELETE
  const handleDelete = async (id: number) => {
    const token = getToken();

    try {
      await fetch(`${API_PUBS}${id}/delete/`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      message.success("Удалено");
      fetchNews();
    } catch (e) {
      console.log(e);
      message.error("Ошибка удаления");
    }
  };

  // ✏️ EDIT
  const handleEdit = (item: News) => {
    setEditing(item);
    setTitle(item.title);
    setBody(item.body || "");
    setStatus(item.status || "PB");
    setIsModalOpen(true);
  };

  const filteredNews = news.filter((i) =>
    i.title.toLowerCase().includes(search.toLowerCase())
  );

  const chartData = [
    {
      name: "Published",
      value: news.filter((n) => n.status === "PB").length,
    },
    {
      name: "Draft",
      value: news.filter((n) => n.status === "DF").length,
    },
  ];

  const COLORS = ["#1677ff", "#ff4d4f"];

  // 📥 EXPORT EXCEL
  const exportToExcel = () => {
    const dataToExport = filteredNews.map((item) => ({
      ID: item.id,
      Title: item.title,
      Status: item.status,
      Slug: item.slug,
    }));

    const ws = XLSX.utils.json_to_sheet(dataToExport);
    const wb = XLSX.utils.book_new();

    XLSX.utils.book_append_sheet(wb, ws, "News");

    const buffer = XLSX.write(wb, {
      bookType: "xlsx",
      type: "array",
    });

    const file = new Blob([buffer], {
      type: "application/octet-stream",
    });

    saveAs(file, "news.xlsx");
  };

  const columns: ColumnsType<News> = [
    { title: "ID", dataIndex: "id", width: 80 },
    { title: "Title", dataIndex: "title" },
    { title: "Status", dataIndex: "status" },
    {
      title: "Actions",
      width: 200,
      render: (_, record) => (
        <>
          <Button onClick={() => handleEdit(record)} style={{ marginRight: 8 }}>
            Edit
          </Button>
          <Button danger onClick={() => handleDelete(record.id)}>
            Delete
          </Button>
        </>
      ),
    },
  ];

  return (
    <div style={{ padding: 20 }}>
      <Title level={2}>News Dashboard</Title>

      <Input
        placeholder="Search..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        style={{ width: 300, marginBottom: 10 }}
      />

      <div style={{ marginBottom: 10 }}>
        <Button type="primary" onClick={() => setIsModalOpen(true)}>
          Add News
        </Button>

        <Button onClick={exportToExcel} style={{ marginLeft: 10 }}>
          Export Excel
        </Button>
      </div>

      <Table
        rowKey="id"
        columns={columns}
        dataSource={filteredNews}
        loading={loading}
        pagination={false}
      />

      <div style={{ width: "100%", height: 300, marginTop: 40 }}>
        <ResponsiveContainer>
          <BarChart data={chartData}>
            <XAxis dataKey="name" />
            <YAxis />
            <Tooltip />
            <Bar dataKey="value" fill="#1677ff" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div style={{ width: "100%", height: 300 }}>
        <ResponsiveContainer>
          <PieChart>
            <Pie data={chartData} dataKey="value" label>
              {chartData.map((_, index) => (
                <Cell key={index} fill={COLORS[index]} />
              ))}
            </Pie>
            <Tooltip />
          </PieChart>
        </ResponsiveContainer>
      </div>

      {/* MODAL */}
      <Modal
        open={isModalOpen}
        onCancel={() => setIsModalOpen(false)}
        onOk={handleSave}
        okText="Save"
      >
        <Input
          placeholder="Title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          style={{ marginBottom: 10 }}
        />

        <Input.TextArea
          placeholder="Body"
          value={body}
          onChange={(e) => setBody(e.target.value)}
          rows={4}
        />

        <Select
          value={status}
          onChange={setStatus}
          style={{ width: "100%", marginTop: 10 }}
          options={[
            { value: "PB", label: "Published" },
            { value: "DF", label: "Draft" },
          ]}
        />
      </Modal>
    </div>
  );
}