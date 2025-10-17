import { NextResponse } from "next/server";
import {
  collection,
  getDocs,
  orderBy,
  query,
  addDoc,
  deleteDoc,
  doc,
  where,
  getDoc,
} from "firebase/firestore";
import { db } from "../../../lib/firebase";
import {
  createTodoSchema,
  bulkDeleteSchema,
  todoSchema,
} from "../../../lib/schemas";
import type { Todo } from "../../../lib/schemas";
import { adminAuth } from "@/lib/firebase-admin";

// Helper function to get user ID from request headers - extract user ID from token
async function getUserId(request: Request): Promise<string | null> {
  const authHeader = request.headers.get("Authorization");
  if (!authHeader?.startsWith("Bearer ")) return null;

  const token = authHeader.replace("Bearer ", "");

  try {
    //. in dev mode: decode the token client-side format
    // const payload = JSON.parse(
    //   Buffer.from(token.split(".")[1], "base64").toString("utf-8")
    // );
    // return payload.user_id || payload.sub;

    //. in prod, verify with Firebase Admin SDK
    const decodedToken = await adminAuth.verifyIdToken(token);
    return decodedToken.uid;
  } catch (error) {
    console.error("Token verification failed:", error);
    return null;
  }
}

//_ GET /api/todos -> list todos for authenticated user
export async function GET(req: Request) {
  try {
    // get authenticated user ID
    const userId = await getUserId(req);
    if (!userId) {
      return NextResponse.json({ error: "unauthorized" }, { status: 401 });
    }

    const todosRef = collection(db, "todos");
    const q = query(
      todosRef,
      where("userId", "==", userId),
      orderBy("createdAt", "desc")
    );
    const snapshot = await getDocs(q);
    const todos: Todo[] = snapshot.docs.map(
      (doc) =>
        ({
          id: doc.id,
          ...doc.data(),
        } as Todo)
    );
    return NextResponse.json(todos);
  } catch (error: any) {
    console.error("Error fetching todos:", error);

    // Check if it's a Firestore index error
    if (
      error?.code === "failed-precondition" ||
      error?.message?.includes("index")
    ) {
      console.error("\n🔥 FIRESTORE INDEX REQUIRED 🔥");
      console.error("Error message:", error.message);
      console.error("\nFirestore will provide a URL in the error above.");
      console.error(
        "Click the URL to automatically create the required index.\n"
      );
    }
    return NextResponse.json(
      { error: "Failed to fetch todos" },
      { status: 500 }
    );
  }
}

//_ POST /api/todos -> create todo for authenticated user
export async function POST(req: Request) {
  try {
    // get authenticated user ID
    const userId = await getUserId(req);
    if (!userId) {
      return NextResponse.json({ error: "unauthorized" }, { status: 401 });
    }

    const body = await req.json();

    // validate input with zod
    const validationResult = createTodoSchema.safeParse(body);
    if (!validationResult.success) {
      return NextResponse.json(
        {
          error: "validation failed",
          details: validationResult.error.message,
        },
        { status: 400 }
      );
    }

    const { title } = validationResult.data;
    const now = new Date().toISOString();

    // create todo to firestore
    const docRef = await addDoc(collection(db, "todos"), {
      title,
      completed: false,
      createdAt: now,
      updatedAt: now,
      userId, // associate with user
    });

    // create new todo object to show to client
    const newTodo: Todo = {
      id: docRef.id,
      title: body.title,
      completed: false,
      createdAt: now,
      updatedAt: now,
    };
    return NextResponse.json(newTodo);
  } catch (err) {
    console.error("Error creating todo:", err);
    return NextResponse.json(
      { error: "Failed to create todo" },
      { status: 500 }
    );
  }
}

//_ DELETE /api/todos -> bulk delete users todos
export async function DELETE(req: Request) {
  try {
    // get user Id
    const userId = await getUserId(req);
    if (!userId) {
      return NextResponse.json(
        {
          error: "unauthorized account",
        },
        { status: 401 }
      );
    }

    const body = await req.json();

    // validate input with zod
    const validationResult = bulkDeleteSchema.safeParse(body);
    if (!validationResult.success) {
      return NextResponse.json(
        {
          error: "validation failed",
          details: validationResult.error.message,
        },
        { status: 400 }
      );
    }

    const { ids } = validationResult.data;

    // verify todos belong to user before deleting
    const todosToVerify = await Promise.all(
      ids.map((id) => getDoc(doc(db, "todos", id)))
    );
    const unauthorizedActivity = todosToVerify.some(
      (todoDoc) => !todoDoc.exists() || todoDoc.data()?.userId !== userId
    );

    if (unauthorizedActivity) {
      return NextResponse.json(
        { error: "forbidden - cannot delete todos that don't belong to you" },
        { status: 403 }
      );
    }

    await Promise.all(ids.map((id) => deleteDoc(doc(db, "todos", id))));

    return NextResponse.json({ ids: body.ids });
  } catch (err) {
    console.error("Error deleting todos:", err);
    return NextResponse.json(
      { error: "Failed to delete todos" },
      { status: 500 }
    );
  }
}
