import { NextResponse } from "next/server";
import { doc, updateDoc, getDoc, deleteDoc } from "firebase/firestore";
import { db } from "../../../../lib/firebase";
import type { Todo } from "../../../../lib/types";
import { updateTodoSchema } from "../../../../lib/schemas";
import { adminAuth } from "@/lib/firebase-admin";

// Helper function to get user ID from request headers - extract user ID from token
async function getUserId(request: Request): Promise<string | null> {
  const authHeader = request.headers.get("Authorization");
  if (!authHeader?.startsWith("Bearer ")) return null;

  const token = authHeader.replace("Bearer ", "");

  try {
    // verify token with firebase admin SDK
    const decodedToken = await adminAuth.verifyIdToken(token);
    return decodedToken.uid;
  } catch (error) {
    console.error("Token verification failed:", error);
    return null;
  }
}

//__ PATCH /api/todos/:id -> update fields
export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });

  try {
    // get user ID
    const userId = await getUserId(req);
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();

    // validate input with zod
    const validationResult = updateTodoSchema.safeParse(body);
    if (!validationResult.success) {
      return NextResponse.json(
        {
          error: "validation failed",
          details: validationResult.error.message,
        },
        { status: 400 }
      );
    }

    const validatedData = validationResult.data;
    const todoRef = doc(db, "todos", id);

    // check if todo exists
    const todoDoc = await getDoc(todoRef);
    if (!todoDoc.exists()) {
      return NextResponse.json({ error: "todo not found" }, { status: 404 });
    }

    // check if todo belongs to user
    const todoData = todoDoc.data();
    if (todoData.userId !== userId) {
      return NextResponse.json({ error: "forbidden" }, { status: 403 });
    }

    const updateData = {
      ...validatedData,
      updatedAt: new Date().toISOString(),
    };

    // update data to firestore
    await updateDoc(todoRef, updateData);

    // send the new updated data to client
    const updatedDoc = await getDoc(todoRef);
    const updatedTodo: Todo = {
      id: updatedDoc.id,
      ...updatedDoc.data(),
    } as Todo;

    return NextResponse.json(updatedTodo);
  } catch (e) {
    console.log(e);
  }
}

//_ DELETE /api/todos/:id -> delete one
export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });

  try {
    // get user Id
    const userId = await getUserId(req);
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const todoRef = doc(db, "todos", id);

    // check if todo exists
    const todoDoc = await getDoc(todoRef);
    if (!todoDoc.exists()) {
      return NextResponse.json({ error: "todo not found" }, { status: 404 });
    }

    // check if todo belongs to user
    const todoData = todoDoc.data();
    if (todoData.userId !== userId) {
      return NextResponse.json({ error: "forbidden" }, { status: 403 });
    }

    await deleteDoc(doc(db, "todos", id));
    return NextResponse.json({ message: `${id} is deleted successfully` });
  } catch (err) {
    console.log(err);
  }
}
