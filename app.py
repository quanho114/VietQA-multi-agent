"""Streamlit Demo for VietQA Multi-Agent System."""

import streamlit as st
import asyncio

st.set_page_config(
    page_title="VietQA - Multi-Agent AI",
    page_icon="🤖",
    layout="wide"
)

# Custom CSS
st.markdown("""
<style>
    .main-header {
        font-size: 2.5rem;
        font-weight: 700;
        margin-bottom: 0.5rem;
    }
    .sub-header {
        color: #888;
        font-size: 1.1rem;
        margin-bottom: 2rem;
    }
    .agent-card {
        background: #1e1e1e;
        border-radius: 10px;
        padding: 1.2rem;
        border: 1px solid #333;
    }
    .route-badge {
        display: inline-block;
        padding: 0.25rem 0.75rem;
        border-radius: 20px;
        font-size: 0.85rem;
        font-weight: 500;
    }
    .route-rag { background: #4a1d96; color: #c4b5fd; }
    .route-math { background: #92400e; color: #fcd34d; }
    .route-direct { background: #065f46; color: #6ee7b7; }
    .route-toxic { background: #991b1b; color: #fca5a5; }
</style>
""", unsafe_allow_html=True)


def get_route_badge(route: str) -> str:
    route_lower = route.lower()
    if "rag" in route_lower:
        return '<span class="route-badge route-rag">🔍 RAG</span>'
    elif "math" in route_lower or "logic" in route_lower:
        return '<span class="route-badge route-math">🧮 Logic Solver</span>'
    elif "direct" in route_lower:
        return '<span class="route-badge route-direct">📖 Direct Answer</span>'
    elif "toxic" in route_lower:
        return '<span class="route-badge route-toxic">🚫 Toxic</span>'
    return f'<span class="route-badge">{route}</span>'


async def run_pipeline(question: str, choices: list[str], model_name: str = None):
    """Run the multi-agent pipeline."""
    from src.data_processing.models import QuestionInput
    from src.data_processing.formatting import question_to_state
    from src.data_processing.answer import normalize_answer
    from src.graph import get_graph
    from src.utils.llm import set_large_model_override
    
    # Set model override
    set_large_model_override(model_name)
    
    try:
        q = QuestionInput(qid="demo", question=question, choices=choices)
        state = question_to_state(q)
        graph = get_graph()
        
        result = await graph.ainvoke(state)
        
        answer = normalize_answer(
            answer=result.get("answer", "A"),
            num_choices=len(choices),
            question_id="demo",
            default="A"
        )
        
        return {
            "answer": answer,
            "route": result.get("route", "unknown"),
            "reasoning": result.get("raw_response", ""),
            "context": result.get("context", "")
        }
    finally:
        # Clear override
        set_large_model_override(None)


def main():
    # Header
    st.markdown('<p class="main-header">🤖 VietQA Multi-Agent</p>', unsafe_allow_html=True)
    st.markdown('<p class="sub-header">Hệ thống AI trả lời câu hỏi trắc nghiệm tiếng Việt</p>', unsafe_allow_html=True)
    
    # Sidebar - System Info
    with st.sidebar:
        st.header("📊 Kiến trúc hệ thống")
        
        st.markdown("**4 Agent chuyên biệt:**")
        agents = [
            ("🔀 Router", "Phân loại câu hỏi"),
            ("🔍 RAG", "Tra cứu kiến thức"),
            ("🧮 Logic Solver", "Giải toán bằng code"),
            ("📖 Direct Answer", "Đọc hiểu văn bản"),
        ]
        for name, desc in agents:
            st.markdown(f"- **{name}**: {desc}")
        
        st.divider()
        
        st.markdown("**Workflow:**")
        st.code("""
Input → Router → classify
├─ toxic → Refusal
├─ direct → Direct Answer  
├─ math → Logic Solver
└─ rag → RAG Pipeline
        """, language=None)
        
        st.divider()
        st.markdown("**Tech Stack:**")
        st.markdown("LangGraph • Qdrant • Vietnamese Bi-encoder")
    
    # Main content
    col1, col2 = st.columns([1, 1])
    
    with col1:
        st.subheader("📝 Nhập câu hỏi")
        
        # Model selection
        from src.utils.llm import get_available_large_models
        available_models = get_available_large_models()
        
        selected_model = st.selectbox(
            "🤖 Chọn Large Model:",
            options=available_models,
            index=1,  # Default to llama-4-scout
            help="Model dùng cho Logic Solver và Direct Answer"
        )
        
        question = st.text_area(
            "Câu hỏi:",
            height=120,
            placeholder="Nhập câu hỏi trắc nghiệm của bạn..."
        )
        
        st.markdown("**Các lựa chọn:**")
        c1, c2 = st.columns(2)
        with c1:
            choice_a = st.text_input("A.", placeholder="Đáp án A")
            choice_c = st.text_input("C.", placeholder="Đáp án C")
        with c2:
            choice_b = st.text_input("B.", placeholder="Đáp án B")
            choice_d = st.text_input("D.", placeholder="Đáp án D")
        
        choices = [choice_a, choice_b, choice_c, choice_d]
        choices = [c for c in choices if c.strip()]
        
        submit = st.button("🚀 Gửi câu hỏi", type="primary", use_container_width=True)
    
    with col2:
        st.subheader("💡 Kết quả")
        
        if submit and question.strip() and len(choices) >= 2:
            with st.spinner("Đang xử lý..."):
                try:
                    result = asyncio.run(run_pipeline(question, choices, selected_model))
                    
                    # Answer
                    st.markdown(f"### Đáp án: **{result['answer']}**")
                    
                    # Model info
                    st.info(f"🤖 Model: {selected_model}")
                    
                    # Route badge
                    st.markdown(get_route_badge(result['route']), unsafe_allow_html=True)
                    
                    # Reasoning
                    if result['reasoning']:
                        with st.expander("📋 Chi tiết suy luận", expanded=True):
                            st.text(result['reasoning'])  # Use text to preserve formatting
                    
                    # Context (for RAG)
                    if result['context']:
                        with st.expander("📚 Context đã truy xuất"):
                            st.markdown(result['context'][:2000] + "..." if len(result['context']) > 2000 else result['context'])
                            
                except Exception as e:
                    st.error(f"Lỗi: {str(e)}")
                    st.info("Hãy đảm bảo đã cấu hình API keys trong file .env")
        
        elif submit:
            st.warning("Vui lòng nhập câu hỏi và ít nhất 2 lựa chọn.")
        
        else:
            st.info("👈 Nhập câu hỏi và các lựa chọn, sau đó nhấn **Gửi câu hỏi**")
    
    # Example questions
    st.divider()
    st.subheader("📌 Câu hỏi mẫu")
    
    examples = [
        {
            "q": "Thủ đô của Việt Nam là gì?",
            "choices": ["Hà Nội", "TP. Hồ Chí Minh", "Đà Nẵng", "Huế"],
            "type": "RAG"
        },
        {
            "q": "Tính giá trị của biểu thức: 2^10 + 3^5 = ?",
            "choices": ["1267", "1024", "243", "1000"],
            "type": "Math"
        },
        {
            "q": "Đoạn văn: 'Ngày 2/9/1945, tại Quảng trường Ba Đình, Chủ tịch Hồ Chí Minh đọc Tuyên ngôn Độc lập.' Hỏi: Sự kiện này diễn ra ở đâu?",
            "choices": ["Quảng trường Ba Đình", "Phủ Chủ tịch", "Nhà hát lớn", "Hoàng thành Thăng Long"],
            "type": "Direct"
        },
    ]
    
    cols = st.columns(3)
    for i, ex in enumerate(examples):
        with cols[i]:
            with st.container(border=True):
                st.markdown(f"**{ex['type']}**")
                st.markdown(f"_{ex['q'][:50]}..._" if len(ex['q']) > 50 else f"_{ex['q']}_")
                if st.button(f"Thử câu này", key=f"ex_{i}"):
                    st.session_state['example_q'] = ex['q']
                    st.session_state['example_choices'] = ex['choices']
                    st.rerun()


if __name__ == "__main__":
    main()
