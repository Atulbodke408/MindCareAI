from fastapi import APIRouter, Depends, HTTPException
from datetime import datetime

from app.core.security import get_current_user
from app.schemas.schemas import ChatMessage

router = APIRouter()

ALZHEIMER_SYSTEM_PROMPT = """You are an expert AI medical assistant specializing in Alzheimer's disease and dementia. 
You help patients, families, and healthcare providers understand:
- Alzheimer's disease and its stages
- MRI scan results and what they mean
- Symptoms and early warning signs
- Prevention strategies and risk factors
- Treatment options and medications
- Lifestyle recommendations for brain health
- Caregiver support and resources
- Latest research and developments

Always be compassionate, clear, and accurate. Remind users to consult qualified neurologists for medical advice.
Do not provide specific diagnoses - explain general information and encourage professional consultation.
Keep responses concise and easy to understand."""

@router.post("/chat")
async def chat(data: ChatMessage, current_user: dict = Depends(get_current_user)):
    """Chat with AI assistant about Alzheimer's disease."""
    try:
        import anthropic
        from app.core.config import settings
        
        if not settings.ANTHROPIC_API_KEY:
            return get_fallback_response(data.message)
        
        client = anthropic.Anthropic(api_key=settings.ANTHROPIC_API_KEY)
        
        messages = []
        for msg in (data.conversation_history or []):
            if msg.get("role") in ["user", "assistant"]:
                messages.append({"role": msg["role"], "content": msg["content"]})
        
        messages.append({"role": "user", "content": data.message})
        
        response = client.messages.create(
            model="claude-sonnet-4-6",
            max_tokens=1024,
            system=ALZHEIMER_SYSTEM_PROMPT,
            messages=messages
        )
        
        return {
            "response": response.content[0].text,
            "timestamp": datetime.utcnow()
        }
        
    except Exception as e:
        return get_fallback_response(data.message)

def get_fallback_response(message: str) -> dict:
    """Provide rule-based responses when AI API is unavailable."""
    message_lower = message.lower()
    
    responses = {
        ("symptom", "sign", "warning"): """**Common Alzheimer's Symptoms:**
• Memory loss affecting daily life (especially recent memories)
• Difficulty planning or solving problems
• Confusion with time or place
• Trouble understanding visual images and spatial relationships
• New problems with words (speaking/writing)
• Misplacing things and losing ability to retrace steps
• Decreased or poor judgment
• Withdrawal from social activities
• Changes in mood and personality

Early detection is crucial. If you notice these signs, please consult a neurologist promptly.""",
        
        ("stage", "mild", "moderate", "severe"): """**Alzheimer's Disease Stages:**

🟢 **Non-Demented / Normal**: No cognitive impairment
🟡 **Very Mild / MCI**: Subtle memory changes, may be age-related  
🟠 **Mild**: Noticeable memory problems, difficulty with complex tasks
🔴 **Moderate**: Significant cognitive decline, needs daily assistance
⚫ **Severe**: Extensive memory loss, requires full-time care

Our AI classifies MRI scans into these 4 categories to assist diagnosis.""",
        
        ("treatment", "medication", "therapy"): """**Alzheimer's Treatment Options:**

**FDA-Approved Medications:**
• Cholinesterase inhibitors (Donepezil, Rivastigmine, Galantamine)
• Memantine (for moderate to severe stages)
• Lecanemab (Leqembi) - newer amyloid-targeting therapy
• Donanemab - recently approved for early stages

**Non-Drug Approaches:**
• Cognitive stimulation therapy
• Physical exercise (shown to slow progression)
• Social engagement activities
• Occupational therapy
• Music and art therapy

**Important**: Always consult a neurologist before starting any treatment.""",
        
        ("prevent", "risk", "lifestyle"): """**Alzheimer's Prevention & Risk Factors:**

**Modifiable Risk Factors:**
• High blood pressure → Control with diet/medication
• Diabetes → Manage blood sugar
• Obesity → Maintain healthy weight
• Physical inactivity → Exercise regularly
• Social isolation → Stay socially active
• Poor sleep → Prioritize quality sleep
• Smoking → Quit smoking
• High alcohol use → Limit alcohol

**Brain-Healthy Lifestyle:**
• Mediterranean diet (fish, vegetables, olive oil)
• Regular aerobic exercise (30 min/day)
• Mental stimulation (reading, puzzles, learning)
• Quality sleep (7-9 hours)
• Stress management""",
        
        ("mri", "scan", "brain"): """**About MRI Scans for Alzheimer's:**

MRI (Magnetic Resonance Imaging) helps detect:
• Brain atrophy (shrinkage) in key regions
• Hippocampus changes (memory center)
• White matter changes
• Ruling out other causes (tumors, strokes)

**Our AI Analysis Process:**
1. **Upload**: You submit the MRI scan
2. **Preprocessing**: Image is cleaned and normalized
3. **Classification**: AI analyzes patterns
4. **Grad-CAM**: Highlights affected brain regions
5. **Report**: Confidence scores for all 4 classes

**Note**: AI analysis assists doctors but doesn't replace clinical evaluation.""",
        
        ("caregiver", "help", "support", "family"): """**Caregiver Support Resources:**

**Practical Tips:**
• Create daily routines and structure
• Simplify tasks with clear instructions
• Ensure home safety (remove tripping hazards)
• Use memory aids (labels, calendars)
• Engage in meaningful activities

**Caregiver Self-Care:**
• Join a caregiver support group
• Seek respite care to take breaks
• Connect with Alzheimer's Association
• Consider professional counseling

**Resources:**
• Alzheimer's Association: alz.org
• Caregiver Action Network
• Local memory care support groups

Remember: Taking care of yourself helps you better care for your loved one."""
    }
    
    for keywords, response in responses.items():
        if any(kw in message_lower for kw in keywords):
            return {"response": response, "timestamp": datetime.utcnow()}
    
    # Default response
    return {
        "response": """I'm your Alzheimer's AI Assistant! I can help you understand:

• 🧠 **Alzheimer's stages and symptoms**
• 📋 **MRI scan results and interpretation**
• 💊 **Treatment options and medications**
• 🏃 **Prevention strategies and lifestyle tips**
• 👨‍👩‍👧 **Caregiver support resources**
• 🔬 **Latest research developments**

What would you like to know? Try asking about symptoms, treatments, prevention, or how to read MRI scan results.""",
        "timestamp": datetime.utcnow()
    }
